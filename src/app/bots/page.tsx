'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Play,
  Pause,
  Square,
  Plus,
  Settings,
  Trash2,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertCircle,
  X,
  ChevronRight,
  Zap,
  Shield,
  Target,
  Bell,
  BellOff,
  Copy,
  BarChart3,
  LineChart,
  Filter,
  Layers,
  Sparkles,
  TestTube,
  ChevronDown,
  Check,
  Info,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';
import { useBotStore } from '@/store/useBotStore';
import {
  BotType,
  BotStatus,
  BotState,
  BotTemplate,
  BotNotification,
  RiskManagement,
  BotPerformanceMetrics,
  IndicatorType,
  ComparisonOperator,
  ConditionNode,
  botDescriptions,
  defaultBotConfigs,
  formatRuntime,
  botTemplates,
  defaultRiskManagement,
  indicatorDescriptions,
  createConditionNode,
  createNotification,
} from '@/lib/botEngine';

const symbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT'];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getStatusColor(status: BotStatus): string {
  switch (status) {
    case 'running':
      return 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30';
    case 'paused':
      return 'bg-[#f0883e]/20 text-[#f0883e] border-[#f0883e]/30';
    case 'stopped':
      return 'bg-[#8b949e]/20 text-[#8b949e] border-[#8b949e]/30';
    case 'error':
      return 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30';
    default:
      return 'bg-[#8b949e]/20 text-[#8b949e] border-[#8b949e]/30';
  }
}

function getRiskColor(risk: 'low' | 'medium' | 'high'): string {
  switch (risk) {
    case 'low':
      return 'text-[#3fb950]';
    case 'medium':
      return 'text-[#f0883e]';
    case 'high':
      return 'text-[#f85149]';
  }
}

function getCategoryColor(category: BotTemplate['category']): string {
  switch (category) {
    case 'beginner':
      return 'bg-[#3fb950]/20 text-[#3fb950]';
    case 'intermediate':
      return 'bg-[#58a6ff]/20 text-[#58a6ff]';
    case 'advanced':
      return 'bg-[#a371f7]/20 text-[#a371f7]';
    case 'aggressive':
      return 'bg-[#f85149]/20 text-[#f85149]';
  }
}

// ============================================
// NOTIFICATION CENTER
// ============================================

function NotificationCenter({
  notifications,
  onClear,
  onMarkRead,
}: {
  notifications: BotNotification[];
  onClear: () => void;
  onMarkRead: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative bg-[#21262d] border-[#30363d] text-[#8b949e]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#f85149] rounded-full text-xs text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[#161b22] border border-[#30363d] rounded-lg shadow-xl z-50">
          <div className="p-3 border-b border-[#30363d] flex items-center justify-between">
            <h3 className="font-medium text-white">Notifications</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="text-xs text-[#8b949e] hover:text-white"
            >
              Clear All
            </Button>
          </div>
          <div className="max-h-96 overflow-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-[#8b949e]">
                <BellOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No notifications</p>
              </div>
            ) : (
              notifications.slice(0, 10).map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => onMarkRead(notif.id)}
                  className={`p-3 border-b border-[#30363d] hover:bg-[#21262d] cursor-pointer ${
                    !notif.read ? 'bg-[#58a6ff]/5' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${
                        notif.type === 'trade'
                          ? 'bg-[#3fb950]'
                          : notif.type === 'error'
                          ? 'bg-[#f85149]'
                          : notif.type === 'warning'
                          ? 'bg-[#f0883e]'
                          : 'bg-[#58a6ff]'
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{notif.title}</p>
                      <p className="text-xs text-[#8b949e]">{notif.message}</p>
                      <p className="text-xs text-[#8b949e] mt-1">
                        {new Date(notif.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// TEMPLATES LIBRARY
// ============================================

function TemplatesLibrary({
  onSelect,
  onClose,
}: {
  onSelect: (template: BotTemplate) => void;
  onClose: () => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<BotTemplate['category'] | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<BotType | 'all'>('all');

  const filteredTemplates = botTemplates.filter((t) => {
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-auto bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#f0883e]" />
              Bot Templates Library
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-[#8b949e]">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div>
              <Label className="text-[#8b949e] text-xs mb-1 block">Experience Level</Label>
              <div className="flex gap-1">
                {(['all', 'beginner', 'intermediate', 'advanced', 'aggressive'] as const).map((cat) => (
                  <Button
                    key={cat}
                    variant={categoryFilter === cat ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCategoryFilter(cat)}
                    className={categoryFilter === cat ? 'bg-[#58a6ff]' : 'bg-[#21262d] border-[#30363d]'}
                  >
                    {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-[#8b949e] text-xs mb-1 block">Strategy Type</Label>
              <div className="flex gap-1">
                {(['all', 'dca', 'grid', 'rsi', 'macd'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={typeFilter === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter(type)}
                    className={typeFilter === type ? 'bg-[#58a6ff]' : 'bg-[#21262d] border-[#30363d]'}
                  >
                    {type === 'all' ? 'All' : type.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="p-4 bg-[#21262d] rounded-lg border border-[#30363d] hover:border-[#58a6ff] transition-colors cursor-pointer"
                onClick={() => onSelect(template)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-white">{template.name}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded ${getCategoryColor(template.category)}`}>
                      {template.category}
                    </span>
                  </div>
                  <Badge variant="outline" className={getRiskColor(botDescriptions[template.type].risk)}>
                    {botDescriptions[template.type].risk.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-[#8b949e] mb-3">{template.description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {template.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-[#30363d] rounded text-[#8b949e]">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-[#161b22] rounded">
                    <p className="text-xs text-[#8b949e]">Win Rate</p>
                    <p className="text-sm font-medium text-[#3fb950]">{template.expectedWinRate}%</p>
                  </div>
                  <div className="p-2 bg-[#161b22] rounded">
                    <p className="text-xs text-[#8b949e]">Sharpe</p>
                    <p className="text-sm font-medium text-white">{template.backtestSharpe?.toFixed(1) || 'N/A'}</p>
                  </div>
                  <div className="p-2 bg-[#161b22] rounded">
                    <p className="text-xs text-[#8b949e]">Type</p>
                    <p className="text-sm font-medium text-[#58a6ff]">{template.type.toUpperCase()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================
// STRATEGY BUILDER
// ============================================

function StrategyBuilder({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (conditions: ConditionNode[]) => void;
}) {
  const [conditions, setConditions] = useState<ConditionNode[]>([]);
  const [selectedIndicator, setSelectedIndicator] = useState<IndicatorType>('RSI');
  const [operator, setOperator] = useState<ComparisonOperator>('<');
  const [value, setValue] = useState(30);

  const addCondition = () => {
    const newCondition = createConditionNode(selectedIndicator, operator, value);
    setConditions([...conditions, newCondition]);
  };

  const removeCondition = (id: string) => {
    setConditions(conditions.filter((c) => c.id !== id));
  };

  const indicators: IndicatorType[] = ['RSI', 'MACD', 'EMA', 'SMA', 'BOLLINGER', 'PRICE', 'VOLUME'];
  const operators: { value: ComparisonOperator; label: string }[] = [
    { value: '>', label: 'Greater than' },
    { value: '<', label: 'Less than' },
    { value: '>=', label: 'Greater or equal' },
    { value: '<=', label: 'Less or equal' },
    { value: '==', label: 'Equals' },
    { value: 'crosses_above', label: 'Crosses Above' },
    { value: 'crosses_below', label: 'Crosses Below' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#a371f7]" />
              Visual Strategy Builder
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-[#8b949e]">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Condition */}
          <div className="p-4 bg-[#21262d] rounded-lg space-y-4">
            <h4 className="font-medium text-white">Add Entry Condition</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-[#8b949e]">Indicator</Label>
                <select
                  value={selectedIndicator}
                  onChange={(e) => setSelectedIndicator(e.target.value as IndicatorType)}
                  className="w-full mt-1 p-2 bg-[#161b22] border border-[#30363d] rounded text-white"
                >
                  {indicators.map((ind) => (
                    <option key={ind} value={ind}>
                      {indicatorDescriptions[ind].name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-[#8b949e]">Operator</Label>
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as ComparisonOperator)}
                  className="w-full mt-1 p-2 bg-[#161b22] border border-[#30363d] rounded text-white"
                >
                  {operators.map((op) => (
                    <option key={op.value} value={op.value}>
                      {op.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-[#8b949e]">Value</Label>
                <Input
                  type="number"
                  value={value}
                  onChange={(e) => setValue(parseFloat(e.target.value))}
                  className="mt-1 bg-[#161b22] border-[#30363d] text-white"
                />
              </div>
            </div>
            <Button onClick={addCondition} className="w-full bg-[#238636] hover:bg-[#238636]/90">
              <Plus className="h-4 w-4 mr-2" />
              Add Condition
            </Button>
          </div>

          {/* Conditions List */}
          <div className="space-y-2">
            <h4 className="font-medium text-white">Entry Conditions (All must be true)</h4>
            {conditions.length === 0 ? (
              <p className="text-[#8b949e] text-sm py-4 text-center">No conditions added yet</p>
            ) : (
              conditions.map((cond, index) => (
                <div
                  key={cond.id}
                  className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    {index > 0 && (
                      <span className="text-xs px-2 py-0.5 bg-[#a371f7]/20 text-[#a371f7] rounded">AND</span>
                    )}
                    <span className="text-white">
                      {cond.indicator} {cond.operator} {cond.compareValue}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCondition(cond.id)}
                    className="text-[#f85149] hover:bg-[#f85149]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-[#21262d] border-[#30363d]">
              Cancel
            </Button>
            <Button
              onClick={() => onSave(conditions)}
              disabled={conditions.length === 0}
              className="flex-1 bg-[#238636] hover:bg-[#238636]/90"
            >
              Save Strategy
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================
// RISK MANAGEMENT PANEL
// ============================================

function RiskManagementPanel({
  riskConfig,
  onChange,
  disabled,
}: {
  riskConfig: RiskManagement;
  onChange: (config: RiskManagement) => void;
  disabled?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="p-4 bg-[#21262d] rounded-lg">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-white"
      >
        <span className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#3fb950]" />
          Risk Management
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* Stop Loss */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <input
                  type="checkbox"
                  checked={riskConfig.stopLossEnabled}
                  onChange={(e) => onChange({ ...riskConfig, stopLossEnabled: e.target.checked })}
                  disabled={disabled}
                  className="accent-[#3fb950]"
                />
                <Label className="text-[#8b949e]">Stop Loss</Label>
              </div>
              <Input
                type="number"
                value={riskConfig.stopLossPercent}
                onChange={(e) => onChange({ ...riskConfig, stopLossPercent: parseFloat(e.target.value) })}
                disabled={disabled || !riskConfig.stopLossEnabled}
                className="bg-[#161b22] border-[#30363d] text-white"
                placeholder="%"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <input
                  type="checkbox"
                  checked={riskConfig.takeProfitEnabled}
                  onChange={(e) => onChange({ ...riskConfig, takeProfitEnabled: e.target.checked })}
                  disabled={disabled}
                  className="accent-[#3fb950]"
                />
                <Label className="text-[#8b949e]">Take Profit</Label>
              </div>
              <Input
                type="number"
                value={riskConfig.takeProfitPercent}
                onChange={(e) => onChange({ ...riskConfig, takeProfitPercent: parseFloat(e.target.value) })}
                disabled={disabled || !riskConfig.takeProfitEnabled}
                className="bg-[#161b22] border-[#30363d] text-white"
                placeholder="%"
              />
            </div>
          </div>

          {/* Trailing Stop */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <input
                  type="checkbox"
                  checked={riskConfig.trailingStopEnabled}
                  onChange={(e) => onChange({ ...riskConfig, trailingStopEnabled: e.target.checked })}
                  disabled={disabled}
                  className="accent-[#3fb950]"
                />
                <Label className="text-[#8b949e]">Trailing Stop</Label>
              </div>
              <Input
                type="number"
                value={riskConfig.trailingStopPercent}
                onChange={(e) => onChange({ ...riskConfig, trailingStopPercent: parseFloat(e.target.value) })}
                disabled={disabled || !riskConfig.trailingStopEnabled}
                className="bg-[#161b22] border-[#30363d] text-white"
                placeholder="%"
              />
            </div>
            <div>
              <Label className="text-[#8b949e] mb-1 block">Activation Level (%)</Label>
              <Input
                type="number"
                value={riskConfig.trailingStopActivation}
                onChange={(e) => onChange({ ...riskConfig, trailingStopActivation: parseFloat(e.target.value) })}
                disabled={disabled || !riskConfig.trailingStopEnabled}
                className="bg-[#161b22] border-[#30363d] text-white"
              />
            </div>
          </div>

          {/* Daily Limits */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-[#8b949e]">Max Daily Loss %</Label>
              <Input
                type="number"
                value={riskConfig.maxDailyLoss}
                onChange={(e) => onChange({ ...riskConfig, maxDailyLoss: parseFloat(e.target.value) })}
                disabled={disabled}
                className="mt-1 bg-[#161b22] border-[#30363d] text-white"
              />
            </div>
            <div>
              <Label className="text-[#8b949e]">Max Daily Trades</Label>
              <Input
                type="number"
                value={riskConfig.maxDailyTrades}
                onChange={(e) => onChange({ ...riskConfig, maxDailyTrades: parseInt(e.target.value) })}
                disabled={disabled}
                className="mt-1 bg-[#161b22] border-[#30363d] text-white"
              />
            </div>
            <div>
              <Label className="text-[#8b949e]">Max Position %</Label>
              <Input
                type="number"
                value={riskConfig.maxPositionSize}
                onChange={(e) => onChange({ ...riskConfig, maxPositionSize: parseFloat(e.target.value) })}
                disabled={disabled}
                className="mt-1 bg-[#161b22] border-[#30363d] text-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// PERFORMANCE DASHBOARD
// ============================================

function PerformanceDashboard({ bot }: { bot: BotState }) {
  // Generate mock performance data for demo
  const mockMetrics: BotPerformanceMetrics = {
    totalTrades: bot.totalTrades,
    winningTrades: Math.floor(bot.totalTrades * 0.6),
    losingTrades: Math.floor(bot.totalTrades * 0.4),
    winRate: 60,
    avgWin: 45.50,
    avgLoss: 28.30,
    largestWin: 125.00,
    largestLoss: 85.00,
    totalPnL: bot.totalPnL,
    realizedPnL: bot.totalPnL,
    unrealizedPnL: 0,
    grossProfit: bot.totalPnL > 0 ? bot.totalPnL * 1.4 : 0,
    grossLoss: bot.totalPnL > 0 ? bot.totalPnL * 0.4 : Math.abs(bot.totalPnL),
    profitFactor: 1.8,
    maxDrawdown: 234.50,
    maxDrawdownPercent: 4.5,
    sharpeRatio: 1.2,
    sortinoRatio: 1.8,
    calmarRatio: 2.1,
    avgTradeDuration: 45,
    avgHoldingPeriod: 0.75,
    profitableDays: 12,
    losingDays: 5,
    currentStreak: 3,
    maxWinStreak: 7,
    maxLoseStreak: 3,
    equityCurve: [],
    dailyReturns: [],
  };

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-[#21262d] rounded-lg text-center">
          <p className="text-xs text-[#8b949e]">Win Rate</p>
          <p className="text-lg font-bold text-[#3fb950]">{mockMetrics.winRate}%</p>
        </div>
        <div className="p-3 bg-[#21262d] rounded-lg text-center">
          <p className="text-xs text-[#8b949e]">Profit Factor</p>
          <p className="text-lg font-bold text-white">{mockMetrics.profitFactor}x</p>
        </div>
        <div className="p-3 bg-[#21262d] rounded-lg text-center">
          <p className="text-xs text-[#8b949e]">Sharpe Ratio</p>
          <p className="text-lg font-bold text-[#58a6ff]">{mockMetrics.sharpeRatio}</p>
        </div>
        <div className="p-3 bg-[#21262d] rounded-lg text-center">
          <p className="text-xs text-[#8b949e]">Max Drawdown</p>
          <p className="text-lg font-bold text-[#f85149]">{mockMetrics.maxDrawdownPercent}%</p>
        </div>
      </div>

      {/* Trade Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-[#21262d] rounded-lg">
          <p className="text-xs text-[#8b949e] mb-2">Trade Distribution</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-[#f85149] rounded-l">
              <div
                className="h-full bg-[#3fb950] rounded-l"
                style={{ width: `${mockMetrics.winRate}%` }}
              />
            </div>
            <span className="text-xs text-white">{mockMetrics.winningTrades}W / {mockMetrics.losingTrades}L</span>
          </div>
        </div>
        <div className="p-3 bg-[#21262d] rounded-lg">
          <p className="text-xs text-[#8b949e] mb-2">Current Streak</p>
          <div className="flex items-center gap-2">
            {mockMetrics.currentStreak > 0 ? (
              <TrendingUp className="h-4 w-4 text-[#3fb950]" />
            ) : (
              <TrendingDown className="h-4 w-4 text-[#f85149]" />
            )}
            <span className={`font-bold ${mockMetrics.currentStreak > 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
              {Math.abs(mockMetrics.currentStreak)} {mockMetrics.currentStreak > 0 ? 'Wins' : 'Losses'}
            </span>
          </div>
        </div>
      </div>

      {/* Avg Win/Loss */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-[#21262d] rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8b949e]">Avg Win</span>
            <span className="text-sm font-medium text-[#3fb950]">{formatCurrency(mockMetrics.avgWin)}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-[#8b949e]">Largest Win</span>
            <span className="text-sm font-medium text-[#3fb950]">{formatCurrency(mockMetrics.largestWin)}</span>
          </div>
        </div>
        <div className="p-3 bg-[#21262d] rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8b949e]">Avg Loss</span>
            <span className="text-sm font-medium text-[#f85149]">-{formatCurrency(mockMetrics.avgLoss)}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-[#8b949e]">Largest Loss</span>
            <span className="text-sm font-medium text-[#f85149]">-{formatCurrency(mockMetrics.largestLoss)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// CREATE BOT MODAL (Enhanced)
// ============================================

interface CreateBotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, type: BotType, symbol: string, template?: BotTemplate) => void;
  initialTemplate?: BotTemplate;
}

function CreateBotModal({ isOpen, onClose, onCreate, initialTemplate }: CreateBotModalProps) {
  const [name, setName] = useState(initialTemplate?.name || '');
  const [type, setType] = useState<BotType>(initialTemplate?.type || 'dca');
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [riskConfig, setRiskConfig] = useState<RiskManagement>(
    initialTemplate?.riskManagement || defaultRiskManagement
  );

  useEffect(() => {
    if (initialTemplate) {
      setName(`${initialTemplate.name} Bot`);
      setType(initialTemplate.type);
      setRiskConfig(initialTemplate.riskManagement);
    }
  }, [initialTemplate]);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim(), type, symbol, initialTemplate);
      setName('');
      setType('dca');
      setSymbol('BTCUSDT');
      setRiskConfig(defaultRiskManagement);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-auto bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#58a6ff]" />
              {initialTemplate ? 'Create from Template' : 'Create New Bot'}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-[#8b949e] hover:text-white">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {initialTemplate && (
            <div className="p-3 bg-[#a371f7]/10 rounded-lg border border-[#a371f7]/20">
              <p className="text-sm text-[#a371f7]">
                Creating from template: <strong>{initialTemplate.name}</strong>
              </p>
            </div>
          )}

          <div>
            <Label className="text-[#8b949e]">Bot Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Trading Bot"
              className="mt-1 bg-[#21262d] border-[#30363d] text-white"
            />
          </div>

          <div>
            <Label className="text-[#8b949e]">Trading Pair</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {symbols.map((s) => (
                <Button
                  key={s}
                  variant={symbol === s ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSymbol(s)}
                  className={symbol === s ? 'bg-[#58a6ff] text-white' : 'bg-[#21262d] text-[#8b949e] border-[#30363d]'}
                >
                  {s.replace('USDT', '')}
                </Button>
              ))}
            </div>
          </div>

          {!initialTemplate && (
            <div>
              <Label className="text-[#8b949e]">Strategy</Label>
              <div className="space-y-2 mt-2">
                {(Object.keys(botDescriptions) as BotType[]).map((botType) => (
                  <div
                    key={botType}
                    onClick={() => setType(botType)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      type === botType
                        ? 'bg-[#58a6ff]/20 border border-[#58a6ff]'
                        : 'bg-[#21262d] border border-transparent hover:border-[#30363d]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-white font-medium">{botDescriptions[botType].name}</p>
                      <span className={`text-xs ${getRiskColor(botDescriptions[botType].risk)}`}>
                        {botDescriptions[botType].risk.toUpperCase()} RISK
                      </span>
                    </div>
                    <p className="text-xs text-[#8b949e] mt-1">{botDescriptions[botType].description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <RiskManagementPanel riskConfig={riskConfig} onChange={setRiskConfig} />

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-[#21262d] border-[#30363d] text-[#8b949e]">
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!name.trim()} className="flex-1 bg-[#238636] hover:bg-[#238636]/90">
              Create Bot
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================
// BOT CARD (Enhanced)
// ============================================

function BotCard({
  bot,
  onSelect,
  onStart,
  onPause,
  onStop,
  onDelete,
  onDuplicate,
}: {
  bot: BotState;
  onSelect: () => void;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const [runtime, setRuntime] = useState(formatRuntime(bot.startedAt));

  useEffect(() => {
    if (bot.status === 'running' && bot.startedAt) {
      const interval = setInterval(() => {
        setRuntime(formatRuntime(bot.startedAt));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [bot.status, bot.startedAt]);

  return (
    <Card className="bg-[#161b22] border-[#30363d] hover:border-[#58a6ff]/50 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Bot className="h-5 w-5 text-[#58a6ff]" />
            {bot.config.name}
          </CardTitle>
          <Badge variant="outline" className={getStatusColor(bot.status)}>
            {bot.status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-[#8b949e]">Strategy</span>
            <span className="text-white">{botDescriptions[bot.config.type].name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8b949e]">Symbol</span>
            <span className="text-white">{bot.config.symbol}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8b949e]">P&L</span>
            <span className={bot.totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}>
              {bot.totalPnL >= 0 ? '+' : ''}{formatCurrency(bot.totalPnL)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8b949e]">Trades</span>
            <span className="text-white">{bot.totalTrades}</span>
          </div>
          {bot.status === 'running' && (
            <div className="flex justify-between text-sm">
              <span className="text-[#8b949e]">Runtime</span>
              <span className="text-white flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {runtime}
              </span>
            </div>
          )}
          {bot.lastError && (
            <div className="p-2 bg-[#f85149]/10 rounded text-xs text-[#f85149] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              {bot.lastError}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {bot.status === 'running' ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPause}
                  className="flex-1 bg-[#21262d] border-[#30363d] text-[#f0883e] hover:bg-[#f0883e]/10"
                >
                  <Pause className="h-4 w-4 mr-1" /> Pause
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onStop}
                  className="bg-[#21262d] border-[#30363d] text-[#f85149] hover:bg-[#f85149]/10"
                >
                  <Square className="h-4 w-4" />
                </Button>
              </>
            ) : bot.status === 'paused' ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onStart}
                  className="flex-1 bg-[#21262d] border-[#30363d] text-[#3fb950] hover:bg-[#3fb950]/10"
                >
                  <Play className="h-4 w-4 mr-1" /> Resume
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onStop}
                  className="bg-[#21262d] border-[#30363d] text-[#f85149] hover:bg-[#f85149]/10"
                >
                  <Square className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onStart}
                  className="flex-1 bg-[#21262d] border-[#30363d] text-[#3fb950] hover:bg-[#3fb950]/10"
                >
                  <Play className="h-4 w-4 mr-1" /> Start
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDuplicate}
                  className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-white"
                  title="Duplicate Bot"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDelete}
                  className="bg-[#21262d] border-[#30363d] text-[#f85149] hover:bg-[#f85149]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={onSelect}
              className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default function BotsPage() {
  const { t } = useTranslation();
  const {
    bots,
    activeBotId,
    createBot,
    deleteBot,
    updateBotConfig,
    startBot,
    pauseBot,
    stopBot,
    setActiveBotId,
  } = useBotStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isStrategyBuilderOpen, setIsStrategyBuilderOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<BotTemplate | undefined>();
  const [notifications, setNotifications] = useState<BotNotification[]>([]);

  const botList = Object.values(bots);
  const activeBot = activeBotId ? bots[activeBotId] : null;

  const runningBots = botList.filter((b) => b.status === 'running');
  const totalPnL = botList.reduce((sum, b) => sum + b.totalPnL, 0);
  const totalTrades = botList.reduce((sum, b) => sum + b.totalTrades, 0);

  const handleCreate = (name: string, type: BotType, symbol: string, template?: BotTemplate) => {
    createBot(name, type, symbol, true);
    // Add notification
    const notif = createNotification(
      'system',
      'System',
      'info',
      'Bot Created',
      `${name} has been created successfully`,
      { type, symbol }
    );
    setNotifications([notif, ...notifications]);
  };

  const handleTemplateSelect = (template: BotTemplate) => {
    setSelectedTemplate(template);
    setIsTemplatesOpen(false);
    setIsCreateModalOpen(true);
  };

  const handleDuplicate = (bot: BotState) => {
    createBot(`${bot.config.name} (Copy)`, bot.config.type, bot.config.symbol, bot.config.isTestnet);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.nav.bots}</h1>
          <p className="text-[#8b949e] mt-1">Manage your automated trading bots</p>
        </div>
        <div className="flex gap-2">
          <NotificationCenter
            notifications={notifications}
            onClear={clearNotifications}
            onMarkRead={markNotificationRead}
          />
          <Button
            variant="outline"
            onClick={() => setIsTemplatesOpen(true)}
            className="bg-[#21262d] border-[#30363d] text-[#f0883e] hover:bg-[#f0883e]/10"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsStrategyBuilderOpen(true)}
            className="bg-[#21262d] border-[#30363d] text-[#a371f7] hover:bg-[#a371f7]/10"
          >
            <Layers className="h-4 w-4 mr-2" />
            Strategy Builder
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)} className="bg-[#238636] hover:bg-[#238636]/90">
            <Plus className="h-4 w-4 mr-2" />
            Create Bot
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <Bot className="h-4 w-4 text-[#58a6ff]" />
              <span className="text-sm text-[#8b949e]">Total Bots</span>
            </div>
            <p className="text-2xl font-bold text-white">{botList.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="h-4 w-4 text-[#3fb950]" />
              <span className="text-sm text-[#8b949e]">Running</span>
            </div>
            <p className="text-2xl font-bold text-[#3fb950]">{runningBots.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              {totalPnL >= 0 ? (
                <TrendingUp className="h-4 w-4 text-[#3fb950]" />
              ) : (
                <TrendingDown className="h-4 w-4 text-[#f85149]" />
              )}
              <span className="text-sm text-[#8b949e]">Total P&L</span>
            </div>
            <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
              {totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="h-4 w-4 text-[#a371f7]" />
              <span className="text-sm text-[#8b949e]">Total Trades</span>
            </div>
            <p className="text-2xl font-bold text-white">{totalTrades}</p>
          </CardContent>
        </Card>
      </div>

      {/* Bot Grid / Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bot List */}
        <div className={activeBot ? 'lg:col-span-2' : 'lg:col-span-3'}>
          {botList.length === 0 ? (
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardContent className="py-20">
                <div className="text-center">
                  <Bot className="h-16 w-16 text-[#30363d] mx-auto mb-4" />
                  <p className="text-white font-medium mb-2">No bots created yet</p>
                  <p className="text-[#8b949e] text-sm mb-4">
                    Create your first trading bot or start from a template
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="outline"
                      onClick={() => setIsTemplatesOpen(true)}
                      className="bg-[#21262d] border-[#30363d] text-[#f0883e]"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      Browse Templates
                    </Button>
                    <Button onClick={() => setIsCreateModalOpen(true)} className="bg-[#238636] hover:bg-[#238636]/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Bot
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {botList.map((bot) => (
                <BotCard
                  key={bot.config.id}
                  bot={bot}
                  onSelect={() => setActiveBotId(bot.config.id)}
                  onStart={() => startBot(bot.config.id)}
                  onPause={() => pauseBot(bot.config.id)}
                  onStop={() => stopBot(bot.config.id)}
                  onDelete={() => deleteBot(bot.config.id)}
                  onDuplicate={() => handleDuplicate(bot)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bot Detail Panel */}
        {activeBot && (
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">{activeBot.config.name}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setActiveBotId(null)} className="text-[#8b949e]">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="performance" className="space-y-4">
                <TabsList className="w-full bg-[#21262d]">
                  <TabsTrigger value="performance" className="flex-1">
                    <BarChart3 className="h-3 w-3 mr-1" />
                    Stats
                  </TabsTrigger>
                  <TabsTrigger value="config" className="flex-1">
                    <Settings className="h-3 w-3 mr-1" />
                    Config
                  </TabsTrigger>
                  <TabsTrigger value="logs" className="flex-1">
                    <Activity className="h-3 w-3 mr-1" />
                    Logs
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="performance">
                  <PerformanceDashboard bot={activeBot} />
                </TabsContent>

                <TabsContent value="config" className="space-y-4">
                  <div className="space-y-3">
                    {Object.entries(activeBot.config.params).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-[#8b949e] text-sm capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Label>
                        <Input
                          type={typeof value === 'boolean' ? 'text' : typeof value === 'number' ? 'number' : 'text'}
                          value={String(value)}
                          onChange={(e) => {
                            const newValue =
                              typeof value === 'number'
                                ? parseFloat(e.target.value) || 0
                                : typeof value === 'boolean'
                                ? e.target.value === 'true'
                                : e.target.value;
                            updateBotConfig(activeBot.config.id, { [key]: newValue });
                          }}
                          className="mt-1 bg-[#21262d] border-[#30363d] text-white"
                          disabled={activeBot.status === 'running'}
                        />
                      </div>
                    ))}
                  </div>

                  {activeBot.status === 'running' && (
                    <p className="text-xs text-[#f0883e]">Stop the bot to modify configuration</p>
                  )}
                </TabsContent>

                <TabsContent value="logs" className="space-y-2">
                  <div className="max-h-[400px] overflow-auto space-y-1">
                    {activeBot.logs.length === 0 ? (
                      <p className="text-center text-[#8b949e] py-8">No logs yet</p>
                    ) : (
                      activeBot.logs.map((log, index) => (
                        <div
                          key={index}
                          className={`p-2 rounded text-xs ${
                            log.type === 'error'
                              ? 'bg-[#f85149]/10 text-[#f85149]'
                              : log.type === 'warning'
                              ? 'bg-[#f0883e]/10 text-[#f0883e]'
                              : log.type === 'trade'
                              ? 'bg-[#3fb950]/10 text-[#3fb950]'
                              : 'bg-[#21262d] text-[#8b949e]'
                          }`}
                        >
                          <span className="opacity-60">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          <span className="ml-2">{log.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modals */}
      <CreateBotModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedTemplate(undefined);
        }}
        onCreate={handleCreate}
        initialTemplate={selectedTemplate}
      />

      {isTemplatesOpen && (
        <TemplatesLibrary onSelect={handleTemplateSelect} onClose={() => setIsTemplatesOpen(false)} />
      )}

      {isStrategyBuilderOpen && (
        <StrategyBuilder
          onClose={() => setIsStrategyBuilderOpen(false)}
          onSave={(conditions) => {
            console.log('Strategy conditions:', conditions);
            setIsStrategyBuilderOpen(false);
            // Would save to custom strategy store
          }}
        />
      )}

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">
            Automated trading involves significant risk. Bots operate in demo/testnet mode only.
            Never risk more than you can afford to lose. {t.disclaimer.message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
