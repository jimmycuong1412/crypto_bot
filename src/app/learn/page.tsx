'use client';

import { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Video,
  Award,
  ChevronRight,
  CheckCircle,
  Clock,
  TrendingUp,
  Shield,
  Bot,
  BarChart3,
  Lightbulb,
  X,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';

interface Course {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  icon: React.ElementType;
  lessons: Lesson[];
  category: 'basics' | 'technical' | 'bots' | 'risk';
}

interface Lesson {
  id: string;
  title: string;
  duration: string;
  content: string;
}

const courses: Course[] = [
  {
    id: 'basics-101',
    title: 'Getting Started with Trading',
    description: 'Learn the basics of cryptocurrency trading',
    level: 'Beginner',
    duration: '2 hours',
    icon: BookOpen,
    category: 'basics',
    lessons: [
      {
        id: 'basics-1',
        title: 'What is Cryptocurrency?',
        duration: '15 min',
        content: `Cryptocurrency is a digital or virtual currency that uses cryptography for security. Unlike traditional currencies issued by governments (fiat currencies), cryptocurrencies operate on decentralized networks based on blockchain technology.

**Key Concepts:**
- **Blockchain**: A distributed ledger that records all transactions across a network of computers
- **Decentralization**: No single entity controls the network
- **Mining/Staking**: Methods to validate transactions and create new coins
- **Wallets**: Digital storage for your cryptocurrencies

**Popular Cryptocurrencies:**
- Bitcoin (BTC) - The first and most valuable cryptocurrency
- Ethereum (ETH) - Platform for smart contracts and DApps
- Solana (SOL) - High-speed, low-cost blockchain
- Binance Coin (BNB) - Native token of Binance ecosystem`,
      },
      {
        id: 'basics-2',
        title: 'Understanding Exchanges',
        duration: '20 min',
        content: `Cryptocurrency exchanges are platforms where you can buy, sell, and trade digital assets. Understanding how they work is crucial for any trader.

**Types of Exchanges:**
- **Centralized (CEX)**: Operated by companies (Binance, Coinbase)
- **Decentralized (DEX)**: Peer-to-peer, no intermediary (Uniswap, PancakeSwap)

**Key Exchange Features:**
- **Order Book**: List of buy and sell orders
- **Trading Pairs**: e.g., BTC/USDT means trading Bitcoin for Tether
- **Fees**: Maker fees (add liquidity) vs Taker fees (remove liquidity)
- **Spot vs Margin**: Spot = own the asset, Margin = borrowed funds

**Security Best Practices:**
- Enable 2-Factor Authentication (2FA)
- Use unique, strong passwords
- Never share your API keys with secret permissions
- Consider hardware wallets for long-term storage`,
      },
      {
        id: 'basics-3',
        title: 'Types of Trading Orders',
        duration: '25 min',
        content: `Understanding order types is essential for executing your trading strategy effectively.

**Market Orders:**
- Execute immediately at current market price
- Guaranteed execution, not guaranteed price
- Best for: Quick entries/exits in liquid markets

**Limit Orders:**
- Execute only at your specified price or better
- Guaranteed price, not guaranteed execution
- Best for: Precise entry/exit points

**Stop Orders:**
- **Stop-Loss**: Sells when price falls to a level (limits losses)
- **Stop-Limit**: Combines stop trigger with limit order
- **Take-Profit**: Automatically sells when profit target is reached

**Advanced Orders:**
- **OCO (One-Cancels-Other)**: Two orders, one cancels when other fills
- **Trailing Stop**: Stop that moves with price
- **Iceberg**: Large order split into smaller visible portions`,
      },
      {
        id: 'basics-4',
        title: 'Reading Candlestick Charts',
        duration: '30 min',
        content: `Candlestick charts are the most popular way to visualize price movements. Each candle shows four data points for a time period.

**Anatomy of a Candlestick:**
- **Open**: Price at start of period
- **Close**: Price at end of period
- **High**: Highest price during period
- **Low**: Lowest price during period
- **Body**: Rectangle between open and close
- **Wicks/Shadows**: Lines above and below body

**Color Meaning:**
- **Green/White**: Close > Open (bullish)
- **Red/Black**: Close < Open (bearish)

**Common Patterns:**
- **Doji**: Open ≈ Close (indecision)
- **Hammer**: Small body, long lower wick (potential reversal)
- **Engulfing**: Large candle "engulfs" previous (trend change)
- **Morning/Evening Star**: Three-candle reversal pattern`,
      },
    ],
  },
  {
    id: 'technical-101',
    title: 'Technical Analysis Fundamentals',
    description: 'Master RSI, MACD, and other indicators',
    level: 'Intermediate',
    duration: '4 hours',
    icon: BarChart3,
    category: 'technical',
    lessons: [
      {
        id: 'tech-1',
        title: 'Moving Averages Explained',
        duration: '30 min',
        content: `Moving averages smooth out price data to identify trends. They're foundational tools in technical analysis.

**Simple Moving Average (SMA):**
- Average of closing prices over N periods
- Equal weight to all prices
- Common periods: 20, 50, 100, 200

**Exponential Moving Average (EMA):**
- More weight to recent prices
- Reacts faster to price changes
- Popular for short-term trading

**Trading Strategies:**
- **Golden Cross**: 50 EMA crosses above 200 EMA (bullish)
- **Death Cross**: 50 EMA crosses below 200 EMA (bearish)
- **Price & MA**: Buy when price above MA, sell when below

**Best Practices:**
- Use multiple timeframes for confirmation
- Don't rely on MAs alone in choppy markets
- Combine with other indicators`,
      },
      {
        id: 'tech-2',
        title: 'RSI (Relative Strength Index)',
        duration: '35 min',
        content: `RSI is a momentum oscillator that measures the speed and magnitude of price movements on a scale of 0-100.

**How RSI Works:**
- Compares average gains vs average losses
- Default period: 14
- Range: 0 to 100

**Key Levels:**
- **Above 70**: Overbought (potential sell signal)
- **Below 30**: Oversold (potential buy signal)
- **50 Line**: Trend direction indicator

**Trading Strategies:**
- **Oversold Bounce**: Buy when RSI < 30 and starts rising
- **Overbought Reversal**: Sell when RSI > 70 and starts falling
- **Divergence**: Price makes new high, RSI doesn't (bearish divergence)

**Pro Tips:**
- In strong trends, overbought/oversold can persist
- Use 80/20 levels in volatile markets
- Combine with price action for confirmation`,
      },
      {
        id: 'tech-3',
        title: 'MACD Indicator Deep Dive',
        duration: '40 min',
        content: `MACD (Moving Average Convergence Divergence) shows the relationship between two EMAs and is excellent for identifying momentum and trend changes.

**MACD Components:**
- **MACD Line**: 12 EMA - 26 EMA
- **Signal Line**: 9 EMA of MACD Line
- **Histogram**: MACD Line - Signal Line

**Trading Signals:**
- **Bullish Crossover**: MACD crosses above signal line
- **Bearish Crossover**: MACD crosses below signal line
- **Zero Line Cross**: Confirms trend direction
- **Divergence**: MACD disagrees with price

**Histogram Analysis:**
- Growing histogram = Momentum increasing
- Shrinking histogram = Momentum decreasing
- Color change often precedes crossover

**Combining with Other Tools:**
- Use RSI to confirm overbought/oversold
- Price action for entry timing
- Support/Resistance for targets`,
      },
      {
        id: 'tech-4',
        title: 'Bollinger Bands Strategy',
        duration: '35 min',
        content: `Bollinger Bands measure volatility and identify overbought/oversold conditions relative to recent price action.

**Band Components:**
- **Middle Band**: 20-period SMA
- **Upper Band**: Middle + (2 × Standard Deviation)
- **Lower Band**: Middle - (2 × Standard Deviation)

**Key Concepts:**
- **Squeeze**: Bands narrow (low volatility, breakout coming)
- **Expansion**: Bands widen (high volatility)
- **Price outside bands**: Potential reversal

**Trading Strategies:**
- **Mean Reversion**: Buy at lower band, sell at upper
- **Breakout**: Trade in direction of band break
- **Walk the Band**: In strong trends, price hugs one band

**Band Width Indicator:**
- (Upper - Lower) / Middle × 100
- Low = Squeeze forming
- Use for timing volatility plays`,
      },
    ],
  },
  {
    id: 'bots-101',
    title: 'Bot Configuration Masterclass',
    description: 'Set up and optimize automated trading bots',
    level: 'Advanced',
    duration: '3 hours',
    icon: Bot,
    category: 'bots',
    lessons: [
      {
        id: 'bot-1',
        title: 'Introduction to Trading Bots',
        duration: '25 min',
        content: `Trading bots automate your strategy, executing trades 24/7 without emotional interference.

**Advantages of Bots:**
- Trade 24/7 without manual monitoring
- Remove emotional decision-making
- Execute strategies consistently
- React instantly to market conditions
- Backtest before going live

**Types of Trading Bots:**
- **DCA Bots**: Dollar-cost averaging
- **Grid Bots**: Buy low, sell high in ranges
- **Signal Bots**: Trade based on indicators
- **Arbitrage Bots**: Exploit price differences

**Important Considerations:**
- Bots are tools, not guaranteed profit machines
- Require monitoring and adjustment
- Market conditions can change quickly
- Always use stop losses
- Start with small amounts`,
      },
      {
        id: 'bot-2',
        title: 'DCA Bot Strategy',
        duration: '30 min',
        content: `Dollar Cost Averaging (DCA) is one of the safest automated strategies, ideal for long-term accumulation.

**How DCA Works:**
- Invest fixed amount at regular intervals
- Regardless of price
- Averages out entry price over time

**Configuration Parameters:**
- **Investment Amount**: How much per purchase
- **Frequency**: Hourly, daily, weekly, monthly
- **Max Investment**: Total capital limit
- **Buy on Dip**: Extra purchase on price drops

**DCA Math Example:**
- Week 1: $100 buys 0.01 BTC at $10,000
- Week 2: $100 buys 0.0125 BTC at $8,000
- Week 3: $100 buys 0.0083 BTC at $12,000
- Average price: $9,677 (lower than average market)

**Best Use Cases:**
- Long-term Bitcoin/ETH accumulation
- Volatile markets where timing is difficult
- Building positions gradually`,
      },
      {
        id: 'bot-3',
        title: 'Grid Trading Bot Setup',
        duration: '40 min',
        content: `Grid bots profit from price oscillation within a range by placing multiple buy and sell orders.

**How Grid Trading Works:**
- Define upper and lower price bounds
- Bot places buy orders below current price
- Places sell orders above current price
- Profits from each completed grid

**Key Parameters:**
- **Upper Price**: Top of trading range
- **Lower Price**: Bottom of trading range
- **Grid Levels**: Number of order pairs
- **Amount Per Grid**: Investment per level

**Calculating Grid Profit:**
- Grid spacing = (Upper - Lower) / Levels
- Profit per grid = Spacing × Amount
- More grids = More trades, less profit each

**Risk Management:**
- Set grids based on historical volatility
- Use stop-loss below lower grid
- Don't grid in strong trends
- Consider fees in profit calculations`,
      },
      {
        id: 'bot-4',
        title: 'Backtesting Your Bot',
        duration: '35 min',
        content: `Backtesting validates your strategy against historical data before risking real capital.

**Why Backtest:**
- Test strategy without real money
- Identify weaknesses and optimize
- Build confidence before live trading
- Calculate realistic expectations

**Key Metrics to Analyze:**
- **Win Rate**: Percentage of profitable trades
- **Profit Factor**: Gross profit / Gross loss
- **Max Drawdown**: Largest peak-to-trough decline
- **Sharpe Ratio**: Risk-adjusted return
- **Total Trades**: Enough data for significance

**Common Backtesting Mistakes:**
- **Overfitting**: Strategy too optimized for past data
- **Survivorship Bias**: Only testing assets that survived
- **Ignoring Fees**: Can eat significant profits
- **Unrealistic Fills**: Assuming perfect execution

**Best Practices:**
- Use out-of-sample data for validation
- Account for slippage and fees
- Test across different market conditions
- Paper trade before going live`,
      },
    ],
  },
  {
    id: 'risk-101',
    title: 'Risk Management Strategies',
    description: 'Protect your capital with proven techniques',
    level: 'Intermediate',
    duration: '2.5 hours',
    icon: Shield,
    category: 'risk',
    lessons: [
      {
        id: 'risk-1',
        title: 'Position Sizing Fundamentals',
        duration: '30 min',
        content: `Position sizing determines how much capital to allocate to each trade - it's crucial for long-term survival.

**The 1-2% Rule:**
- Never risk more than 1-2% of capital per trade
- $10,000 account = $100-200 max risk per trade
- Allows 50+ losing trades before significant damage

**Position Size Formula:**
Position Size = Risk Amount / (Entry - Stop Loss)

**Example:**
- Account: $10,000
- Risk: 2% = $200
- Entry: $100
- Stop Loss: $95
- Position Size = $200 / $5 = 40 units
- Total Investment = 40 × $100 = $4,000

**Kelly Criterion:**
- More aggressive position sizing
- f* = (bp - q) / b
- Where b=odds, p=win rate, q=loss rate
- Many traders use "Half Kelly" for safety`,
      },
      {
        id: 'risk-2',
        title: 'Stop Loss Strategies',
        duration: '35 min',
        content: `Stop losses are your primary defense against large losses. Understanding when and where to place them is critical.

**Types of Stop Losses:**
- **Fixed Percentage**: e.g., 5% below entry
- **ATR-Based**: Adapts to volatility
- **Support Level**: Below key technical level
- **Trailing Stop**: Moves with price

**ATR Stop Loss Calculation:**
- Calculate 14-period ATR
- Stop = Entry - (1.5 × ATR) for long
- Adjusts automatically to volatility

**Common Mistakes:**
- Stops too tight (stopped out by noise)
- Stops too wide (unnecessary risk)
- Moving stops further away
- No stops at all

**Pro Tips:**
- Place stops at invalidation points
- Account for spread and slippage
- Don't chase with mental stops
- Review and adjust regularly`,
      },
      {
        id: 'risk-3',
        title: 'Portfolio Diversification',
        duration: '30 min',
        content: `Diversification reduces risk by spreading capital across uncorrelated assets.

**Correlation in Crypto:**
- Most altcoins correlate highly with BTC
- True diversification is challenging
- Consider different sectors: DeFi, L1, L2, etc.

**Portfolio Allocation Models:**
- **60/40**: 60% BTC/ETH, 40% altcoins
- **Core-Satellite**: Core holdings + speculative
- **Equal Weight**: Same allocation to all assets

**Rebalancing:**
- Periodically restore target allocation
- Sell winners, buy underperformers
- Monthly or quarterly typically
- Can improve returns and reduce risk

**Non-Crypto Diversification:**
- Consider stablecoins (USDT, USDC)
- Different exchanges/wallets
- Other asset classes entirely`,
      },
      {
        id: 'risk-4',
        title: 'Trading Psychology',
        duration: '35 min',
        content: `Emotional control often separates successful traders from unsuccessful ones.

**Common Psychological Traps:**
- **FOMO**: Fear of missing out on gains
- **Revenge Trading**: Trying to recover losses
- **Overconfidence**: After winning streak
- **Paralysis**: Fear of making decisions

**Building Discipline:**
- Follow your trading plan strictly
- Use checklists for entries/exits
- Journal every trade
- Take breaks after losses

**Handling Losses:**
- Accept losses as part of trading
- Review without emotional attachment
- Focus on process, not outcomes
- Never let one trade define you

**Healthy Trading Habits:**
- Set daily loss limits
- Take profits systematically
- Step away when emotional
- Maintain life balance`,
      },
    ],
  },
];

function LessonModal({
  lesson,
  courseTitle,
  onClose,
}: {
  lesson: Lesson;
  courseTitle: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-3xl max-h-[80vh] bg-[#161b22] border-[#30363d] overflow-hidden">
        <CardHeader className="border-b border-[#30363d]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#8b949e]">{courseTitle}</p>
              <CardTitle className="text-white mt-1">{lesson.title}</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-[#8b949e] hover:text-white"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6 overflow-auto max-h-[60vh]">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-[#8b949e]" />
            <span className="text-sm text-[#8b949e]">{lesson.duration}</span>
          </div>
          <div className="prose prose-invert max-w-none">
            {lesson.content.split('\n\n').map((paragraph, idx) => {
              if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                return (
                  <h3 key={idx} className="text-white text-lg font-semibold mt-6 mb-3">
                    {paragraph.replace(/\*\*/g, '')}
                  </h3>
                );
              }
              if (paragraph.includes('- **')) {
                const items = paragraph.split('\n').filter((line) => line.startsWith('- '));
                return (
                  <ul key={idx} className="space-y-2 my-4">
                    {items.map((item, i) => {
                      const match = item.match(/- \*\*(.+?)\*\*: (.+)/);
                      if (match) {
                        return (
                          <li key={i} className="text-[#c9d1d9]">
                            <span className="text-white font-medium">{match[1]}</span>: {match[2]}
                          </li>
                        );
                      }
                      return (
                        <li key={i} className="text-[#c9d1d9]">
                          {item.replace('- ', '')}
                        </li>
                      );
                    })}
                  </ul>
                );
              }
              return (
                <p key={idx} className="text-[#c9d1d9] my-4">
                  {paragraph}
                </p>
              );
            })}
          </div>
          <div className="mt-6 pt-6 border-t border-[#30363d] flex justify-end">
            <Button className="bg-[#238636] hover:bg-[#238636]/90">
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark as Complete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LearnPage() {
  const { t } = useTranslation();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const categories = [
    { id: 'all', label: 'All Courses' },
    { id: 'basics', label: 'Basics' },
    { id: 'technical', label: 'Technical Analysis' },
    { id: 'bots', label: 'Trading Bots' },
    { id: 'risk', label: 'Risk Management' },
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner':
        return 'bg-[#3fb950]/10 text-[#3fb950] border-[#3fb950]/30';
      case 'Intermediate':
        return 'bg-[#f0883e]/10 text-[#f0883e] border-[#f0883e]/30';
      case 'Advanced':
        return 'bg-[#a371f7]/10 text-[#a371f7] border-[#a371f7]/30';
      default:
        return 'bg-[#8b949e]/10 text-[#8b949e] border-[#8b949e]/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.nav.learn}</h1>
          <p className="text-[#8b949e] mt-1">
            Educational resources to improve your trading skills
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#f0883e]" />
          <span className="text-[#8b949e] text-sm">{courses.length} courses available</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="h-4 w-4 text-[#58a6ff]" />
              <span className="text-sm text-[#8b949e]">Total Lessons</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {courses.reduce((sum, c) => sum + c.lessons.length, 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-[#3fb950]" />
              <span className="text-sm text-[#8b949e]">Total Duration</span>
            </div>
            <p className="text-2xl font-bold text-white">11.5 hours</p>
          </CardContent>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-[#f0883e]" />
              <span className="text-sm text-[#8b949e]">Skill Levels</span>
            </div>
            <p className="text-2xl font-bold text-white">All Levels</p>
          </CardContent>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-1">
              <Award className="h-4 w-4 text-[#a371f7]" />
              <span className="text-sm text-[#8b949e]">Certificates</span>
            </div>
            <p className="text-2xl font-bold text-white">Available</p>
          </CardContent>
        </Card>
      </div>

      {/* Course Grid or Course Detail */}
      {selectedCourse ? (
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCourse(null)}
                  className="text-[#8b949e]"
                >
                  ← Back
                </Button>
                <div>
                  <CardTitle className="text-white">{selectedCourse.title}</CardTitle>
                  <p className="text-sm text-[#8b949e] mt-1">{selectedCourse.description}</p>
                </div>
              </div>
              <Badge variant="outline" className={getLevelColor(selectedCourse.level)}>
                {selectedCourse.level}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedCourse.lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  onClick={() => setSelectedLesson(lesson)}
                  className="flex items-center justify-between p-4 bg-[#21262d] rounded-lg cursor-pointer hover:bg-[#30363d] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#58a6ff]/20 flex items-center justify-center text-[#58a6ff] font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-white font-medium">{lesson.title}</p>
                      <p className="text-sm text-[#8b949e]">{lesson.duration}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[#8b949e]" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-[#21262d]">
            {categories.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.id}>
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((cat) => (
            <TabsContent key={cat.id} value={cat.id}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses
                  .filter((c) => cat.id === 'all' || c.category === cat.id)
                  .map((course) => {
                    const Icon = course.icon;
                    return (
                      <Card
                        key={course.id}
                        onClick={() => setSelectedCourse(course)}
                        className="bg-[#161b22] border-[#30363d] hover:border-[#58a6ff]/50 transition-colors cursor-pointer"
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-[#58a6ff]/10 rounded-lg">
                                <Icon className="h-6 w-6 text-[#58a6ff]" />
                              </div>
                              <div>
                                <CardTitle className="text-white text-lg">{course.title}</CardTitle>
                                <p className="text-sm text-[#8b949e] mt-1">{course.description}</p>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className={getLevelColor(course.level)}>
                                {course.level}
                              </Badge>
                              <span className="text-sm text-[#8b949e]">{course.duration}</span>
                            </div>
                            <span className="text-sm text-[#8b949e]">
                              {course.lessons.length} lessons
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Lesson Modal */}
      {selectedLesson && selectedCourse && (
        <LessonModal
          lesson={selectedLesson}
          courseTitle={selectedCourse.title}
          onClose={() => setSelectedLesson(null)}
        />
      )}

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">
            Educational content is for informational purposes only and does not constitute financial
            advice. {t.disclaimer.message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
