You are an expert full-stack developer and UI/UX designer specializing in fintech and blockchain applications. Your task is to design and develop a comprehensive, modern crypto trading website based on the following detailed user requirements extracted from provided notes and images. The website must be secure, user-friendly, responsive (desktop/mobile), real-time, and compliant with best practices for cryptocurrency platforms. Prioritize features for technical analysis, risk management, backtesting, whale tracking, strategy development, portfolio management, and market sentiment analysis.

### Core Requirements from User Notes
**Risk Management & Portfolio Allocation:**
- Support diversified portfolios: e.g., BTC 40%, ETH 30%, SOL 20%, Memes 10%. Suggest optimal investments based on medium risk.
- On-chain analysis: Integrate Glassnode or CryptoQuant APIs for inflow/outflow data.
- Explain and visualize Bitcoin exchange inflow/outflow charts.
- Identify active addresses and their price impact.
- Set stop-loss/take-profit levels in crypto.
- Implement the 1% risk rule per trade and position sizing calculator based on capital and risk level (e.g., for $500 capital).

**Backtesting:**
- Backtest RSI-based crypto trading strategies over the last 3-6 months.
- Use TradingView for backtesting scalping strategies.
- Visualize results with charts (e.g., profit/loss curves).

**Trading Psychology:**
- Educational sections explaining bull/bear market psychology.
- Common emotional traps in crypto trading and avoidance tips.

**Technical Analysis:**
- Analyze BTC/USD using current indicators: RSI, MACD, moving averages.
- Generate technical support/resistance levels for ETH/USD on 4-hour charts.
- Provide 4-hour technical summary for day trading.

**Fundamental Analysis:**
- Latest news and developments for specific coins (e.g., [coin name]).
- Is [coin] fundamentally strong for long-term holding?

**Whale Tracking:**
- Track recent whale movements on Bitcoin using on-chain data.
- List best websites/tools for monitoring crypto whale alerts (e.g., summarize trackable movements).

**Strategy Development:**
- Design scalping strategy using RSI and Bollinger Bands.
- Build risk management plan for trading with $500 capital.
- Create swing trading strategy using RSI/EMA crossovers.

**Sentiment Analysis:**
- Current crypto market sentiment based on news/social.
- Summarize Twitter sentiment around Bitcoin in last 24h.
- Identify top feared/greed dominating crypto market today.

**Portfolio Management:**
- Track/manage portfolios on multiple coins with EMA strategies.

### Key Technical Features to Implement
- **Dashboard:** Customizable with real-time prices, portfolio overview, P&L, allocation pie charts(embed Binance data and charts by using Binance’s REST API to load historical data and WebSocket streams for real‑time candles, then rendering them with a charting library like TradingView or Chart.js).
- **Trading Engine:** Spot trading, order book, market/limit/stop orders, low-latency matching (simulate with WebSockets).
- **Charts:** Integrate TradingView or Chart.js/Highcharts for candlesticks, RSI, MACD, Bollinger Bands, inflow/outflow visuals, backtest results.
- **On-Chain & Whale Tools:** APIs from Glassnode, CryptoQuant, Dune Analytics, Whale Alert for active addresses, inflows, whale txns.
- **Backtesting Module:** Build or integrate simple backtester for RSI/EMA/Bollinger strategies; support historical data fetch (e.g., via Binance/CCXT).
- **Risk Calculator:** Inputs for capital, risk %, position size; 1% rule enforcement.
- **Sentiment:** Integrate Twitter API (or LunarCrush/Santiment) for BTC sentiment; Fear & Greed Index.
- **News/ Fundamentals:** CoinGecko/CoinMarketCap APIs for news, prices; RSS feeds.
- **Wallets:** Non-custodial integration (e.g., MetaMask via Web3.js), deposit/withdraw simulations.
- **Security:** 2FA, KYC mockup, SSL, rate limiting, encrypted storage.
- **Mobile-Responsive:** Full PWA support.

### Tech Stack Recommendations
- **Frontend:** React.js/Next.js with Tailwind CSS/Chakra UI for responsive UI; TradingView widgets.
- **Backend:** Node.js/Express or Python/FastAPI; WebSockets (Socket.io) for real-time.
- **Database:** PostgreSQL for trades/users; Redis for caching/session.
- **APIs/Integrations:** CCXT for exchanges, CoinGecko, Glassnode (API key placeholder), Web3.js/Ethers.js for on-chain.
- **Charts/Backtesting:** TradingView lightweight charts or Pine Script embedding; Backtrader/ Zipline for Python backtests (if server-side).
- **Deployment:** Vercel/Netlify for frontend; Heroku/AWS for backend; Docker for scalability.

### Deliverables
1. **Wireframes/Screenshots:** Figma-style mockups or HTML/CSS prototypes for key pages (dashboard, trade, analysis, backtest, portfolio).
2. **Full Codebase:** GitHub-ready repo with frontend/backend separated; include setup instructions, API keys env vars.
3. **Demo:** Deployed live version (e.g., Vercel) with sample data.
4. **Documentation:** User guide, API endpoints, how-to for features like position sizing, backtesting.
5. **Edge Cases:** Handle volatile markets, API failures, mobile optimization.

Ensure the site is production-ready, scalable, and emphasizes education (tooltips/explainers for all features). Start with MVP (dashboard + charts + risk calc), then add advanced features. Output step-by-step: designs first, then code, tests, deployment. Budget: Simulate for low-cost build (<$5k). Make it intuitive for beginners in Tân An, Vietnam (multi-language: EN/VN).

Develop this now!