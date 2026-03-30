export interface AcademyDocument {
  slug: string;
  title: string;
  subtitle: string;
  icon: string; // lucide icon name
  category: "getting-started" | "reports" | "analysis-tools" | "advanced";
  estimatedReadTime: number; // minutes
  sections: AcademySection[];
}

export interface AcademySection {
  heading: string;
  content: string; // markdown
}

export const ACADEMY_DOCUMENTS: AcademyDocument[] = [
  // ─── GETTING STARTED ───
  {
    slug: "platform-overview",
    title: "Platform Overview",
    subtitle: "Your complete guide to using the COT Analyzer for daily trading decisions",
    icon: "LayoutDashboard",
    category: "getting-started",
    estimatedReadTime: 12,
    sections: [
      {
        heading: "What is the COT Analyzer?",
        content: `The COT Analyzer is an **institutional-grade trading analysis platform** designed to help currency traders interpret Commitments of Traders (COT) data, central bank policy, and macroeconomic fundamentals to make informed trading decisions.

Unlike retail trading tools that focus on technical analysis alone, this platform provides the **same type of analysis used by hedge funds, proprietary trading desks, and institutional investors**. It combines:

- **CFTC COT Data** — Real positioning data from leveraged funds and institutional traders
- **Central Bank Policy Analysis** — How monetary policy decisions drive currency trends
- **Macroeconomic Fundamentals** — GDP, inflation, trade balance, and other key indicators
- **AI-Powered Analysis** — LLM-generated institutional-quality reports and trade recommendations

The platform automatically fetches new data, generates reports, and provides actionable trade setups every week.`
      },
      {
        heading: "How to Use This Platform in Your Daily Trading Routine",
        content: `**Monday Morning (Pre-Market Preparation):**
1. Open the **Dashboard** for a quick overview of the latest report status and key metrics
2. Read the latest **COT Leveraged Funds Report** — this tells you what institutional traders are doing
3. Check the **Trading Bias** page for directional signals on your watchlist pairs
4. Review the **Pair Report Cards** for any pairs you plan to trade this week

**During the Week:**
5. Monitor the **Market Sentiment** page for shifts in risk appetite (Risk-On vs Risk-Off)
6. Check the **Central Banks** page before any scheduled central bank meetings or speeches
7. Use the **Fundamentals Scorecard** to compare currency pairs before entering trades

**Friday Evening (Weekly Review):**
8. New COT data is released by the CFTC every Friday at 3:30 PM ET
9. The platform automatically generates updated reports every Saturday morning
10. Compare this week's positioning changes with last week's to spot emerging trends

**Key Principle:** The COT data shows you *what the big players are doing*. Your job is to align your trades with institutional flow, not fight against it.`
      },
      {
        heading: "Understanding the Dashboard",
        content: `The **Dashboard** is your command center. It provides at-a-glance information about:

| Widget | What It Shows | Why It Matters |
|--------|--------------|----------------|
| Latest COT Report | Status and date of the most recent report | Confirms you have fresh data |
| CB Report | Latest central bank institutional report | Shows current monetary policy landscape |
| Pair Reports | Count of generated pair report cards | Tracks coverage across all 26 pairs |
| Quick Stats | Key metrics like top-ranked currency | Instant snapshot of market positioning |

The Dashboard also shows alerts when new reports are available or when significant positioning changes are detected.`
      },
      {
        heading: "Navigation Guide",
        content: `The sidebar navigation is organized into logical sections:

**Reports Section:**
- **COT Report** — Weekly institutional positioning analysis
- **CB Institutional Report** — Central bank meeting analysis (quarterly)
- **Pair Report Cards** — Individual pair analysis for all 26 pairs

**Analysis Tools:**
- **Trading Bias** — Quick directional signals (LONG/SHORT/NEUTRAL)
- **Market Sentiment** — Risk appetite and key market indicators
- **Central Banks** — Rate tracker and policy stance overview
- **Fundamentals** — Macroeconomic scorecard comparison

**Archives:**
- **COT Archive** — Historical COT reports
- **CB Archive** — Historical central bank reports

**Admin (Admin Only):**
- **User Management** — Approve/reject user access requests`
      },
      {
        heading: "Data Sources and Refresh Schedule",
        content: `All data on this platform comes from **free, publicly available sources**:

| Data Type | Source | Refresh Schedule |
|-----------|--------|-----------------|
| COT Positioning | CFTC Traders in Financial Futures (TFF) | Weekly (Saturday 6:00 AM UTC) |
| Central Bank Rates | Public central bank announcements | After each meeting cycle (~8x/year) |
| Market Sentiment | Free market data APIs | On-demand refresh |
| Fundamentals | Public economic databases | Quarterly updates |
| Pair Report Cards | AI-generated from multiple data sources | Weekly (Saturday 7:00 AM UTC) |

**Important:** COT data is released by the CFTC every Friday at 3:30 PM Eastern Time, but it reflects positions as of the previous Tuesday. This means there is a 3-day lag in the data. The platform accounts for this in its analysis.`
      }
    ]
  },

  // ─── COT REPORT ───
  {
    slug: "cot-report",
    title: "COT Leveraged Funds Report",
    subtitle: "Understanding institutional positioning through CFTC Commitments of Traders data",
    icon: "FileText",
    category: "reports",
    estimatedReadTime: 18,
    sections: [
      {
        heading: "What is the Commitments of Traders (COT) Report?",
        content: `The **Commitments of Traders (COT) report** is published weekly by the U.S. Commodity Futures Trading Commission (CFTC). It provides a breakdown of the open interest positions held by different categories of traders in the futures markets.

This platform specifically uses the **Traders in Financial Futures (TFF)** report, which categorizes traders into:

| Category | Who They Are | Why They Matter |
|----------|-------------|-----------------|
| **Dealer/Intermediary** | Large banks and dealers | Market makers, often take the other side of trades |
| **Asset Manager/Institutional** | Pension funds, insurance companies, mutual funds | Long-term positioning, trend followers |
| **Leveraged Funds** | Hedge funds, CTAs, proprietary trading firms | **Most important for short-term trading** — they are the "smart money" |
| **Other Reportables** | Other large traders not in the above categories | Mixed signals, less useful for analysis |

**Why Leveraged Funds matter most:** Hedge funds and CTAs are the most active speculative participants. Their positioning changes often precede major price moves. When leveraged funds are aggressively long a currency, it signals institutional conviction in that currency's strength.`
      },
      {
        heading: "How to Read the COT Analysis",
        content: `Each instrument in the COT report shows:

**Net Position:** The difference between long and short contracts held by leveraged funds.
- **Positive net position** = More longs than shorts = Institutional BULLISH bias
- **Negative net position** = More shorts than longs = Institutional BEARISH bias

**Week-over-Week Change:** How the net position changed from the previous week.
- **Increasing longs** = Institutions are adding bullish bets = Strengthening bullish conviction
- **Increasing shorts** = Institutions are adding bearish bets = Strengthening bearish conviction
- **Decreasing longs** = Profit-taking or conviction fading = Potential trend reversal
- **Decreasing shorts** = Short-covering = Potential bottom forming

**Open Interest:** Total number of outstanding contracts.
- **Rising OI + Rising price** = New money entering, trend is strong
- **Rising OI + Falling price** = New shorts entering, downtrend is strong
- **Falling OI + Rising price** = Short-covering rally, may not sustain
- **Falling OI + Falling price** = Long liquidation, selling pressure may ease

**Practical Example:**
If EUR leveraged funds show net long 85,000 contracts (up 12,000 from last week) while USD shows net short -45,000 contracts (down 8,000), this tells you institutions are aggressively buying EUR and selling USD. This is a strong signal for EURUSD upside.`
      },
      {
        heading: "Instruments Covered",
        content: `The COT report on this platform covers **14 instruments** across four categories:

**Major Currencies (10):**
EUR, GBP, JPY, CHF, CAD, AUD, NZD, USD (via DXY), MXN, ZAR

These are futures contracts traded on the Chicago Mercantile Exchange (CME). Each represents a bet on that currency's value against the US Dollar.

**Cryptocurrency:**
Bitcoin (BTC) — Institutional crypto positioning via CME Bitcoin futures

**Precious Metals:**
Gold and Silver — Key safe-haven assets that correlate with risk sentiment

**Energy:**
WTI Crude Oil — Important for commodity currencies (CAD, AUD, NOK)

**Equity Indices:**
S&P 500 and Nasdaq — Risk appetite indicators; when institutions are long equities, they tend to be in "risk-on" mode, favoring AUD, NZD, and emerging market currencies.`
      },
      {
        heading: "How COT Data Influences Currency Charts",
        content: `COT data is a **leading indicator** — it often signals moves before they appear on price charts. Here is how to use it:

**Signal 1: Extreme Positioning**
When leveraged funds reach historically extreme net long or net short positions, a reversal becomes increasingly likely. Think of it like a rubber band — the more it stretches, the harder it snaps back.

*Example:* If EUR net longs reach 150,000 contracts (near all-time highs), there are very few new buyers left. Any negative catalyst can trigger a cascade of profit-taking, sending EURUSD sharply lower.

**Signal 2: Divergence Between Price and Positioning**
When price makes new highs but net positioning is declining, this is a bearish divergence. Institutions are quietly reducing exposure even as price rises — they expect a reversal.

*Example:* GBPUSD makes a new 3-month high, but GBP net longs dropped by 15,000 contracts. This divergence suggests the rally is running out of institutional support.

**Signal 3: Rapid Position Changes**
Large week-over-week changes (>20% of open interest) signal a shift in institutional conviction. These often precede multi-week trends.

*Example:* JPY net shorts decrease by 30,000 contracts in one week. This massive short-covering suggests institutions expect JPY strength — look for USDJPY downside.

**Signal 4: Cross-Currency Confirmation**
When multiple currencies show aligned positioning (e.g., EUR longs + GBP longs + USD shorts), the signal is much stronger than any single currency alone.`
      },
      {
        heading: "Using the Currency Strength Rankings",
        content: `The **Currency Strength Rankings** section ranks all 8 major currencies from strongest to weakest based on institutional positioning data. This ranking is calculated by:

1. **Net position size** — Larger net longs = stronger ranking
2. **Week-over-week change** — Improving positioning = bonus points
3. **Relative positioning** — Compared to historical norms
4. **Open interest trends** — Growing OI confirms conviction

**How to use rankings in trading:**

The most profitable trades come from pairing the **strongest currency** against the **weakest currency**. If the rankings show:

1. AUD (strongest)
2. EUR
3. GBP
4. ...
5. ...
6. CHF
7. USD
8. JPY (weakest)

Then the highest-probability trade is **AUDJPY long** (buying the strongest, selling the weakest). The second-best would be **EURJPY long** or **AUDUSD long**.

**Important:** Rankings should be used in conjunction with other analysis (central bank policy, fundamentals, technicals). A currency can be institutionally strong but face headwinds from an upcoming central bank decision.`
      },
      {
        heading: "Understanding the Directional Probability Matrix",
        content: `The **26-Pair Directional Probability Matrix** is one of the most powerful tools on this platform. It shows the probability of each currency pair moving in a specific direction over the coming week, based on institutional positioning data.

**How to read the matrix:**

Each cell shows:
- **Direction** (BULLISH / BEARISH / NEUTRAL)
- **Probability** (percentage, e.g., 78%)

**Probability Tiers:**
| Probability | Meaning | Action |
|------------|---------|--------|
| 85-100% | Very high conviction | Primary trade candidates |
| 70-84% | High conviction | Strong trade candidates |
| 55-69% | Moderate conviction | Secondary trades, need confirmation |
| 40-54% | Low conviction / Neutral | Avoid or wait for clarity |
| Below 40% | Contrarian signal | Consider opposite direction |

**The 26 pairs covered include:**
- **USD Majors:** EURUSD, GBPUSD, USDJPY, USDCHF, USDCAD, AUDUSD, NZDUSD
- **EUR Crosses:** EURGBP, EURJPY, EURCHF, EURCAD, EURAUD, EURNZD
- **GBP Crosses:** GBPJPY, GBPCHF, GBPCAD, GBPAUD, GBPNZD
- **AUD Crosses:** AUDJPY, AUDCAD, AUDCHF, AUDNZD
- **CAD Crosses:** CADJPY, CADCHF
- **NZD Crosses:** NZDJPY, NZDCHF

**Pro Tip:** Focus on pairs where the probability is above 75% AND both currencies are moving in opposite directions in the strength rankings. These are the highest-conviction setups.`
      }
    ]
  },

  // ─── CENTRAL BANKS ───
  {
    slug: "central-banks",
    title: "Central Banks & Monetary Policy",
    subtitle: "How central bank decisions, rates, and forward guidance drive currency markets",
    icon: "Landmark",
    category: "reports",
    estimatedReadTime: 20,
    sections: [
      {
        heading: "Why Central Banks Are the Most Important Driver of Currency Markets",
        content: `Central banks are the **single most important factor** in determining long-term currency trends. While COT data shows you what institutions are doing, central bank policy tells you **why** they are doing it.

**The fundamental principle:** Money flows to where it earns the highest return. When a central bank raises interest rates, it makes that country's currency more attractive to hold (higher yield). When it cuts rates, the currency becomes less attractive.

But it is not just about the current rate — it is about **expectations of future rates**. Markets are forward-looking. A central bank that signals future rate hikes will see its currency strengthen even before the hikes happen.

**The 8 central banks tracked on this platform:**

| Central Bank | Currency | Meeting Frequency |
|-------------|----------|-------------------|
| Federal Reserve (Fed) | USD | 8 times/year |
| European Central Bank (ECB) | EUR | 8 times/year |
| Bank of England (BOE) | GBP | 8 times/year |
| Bank of Japan (BOJ) | JPY | 8 times/year |
| Reserve Bank of Australia (RBA) | AUD | 8 times/year |
| Reserve Bank of New Zealand (RBNZ) | NZD | 7 times/year |
| Bank of Canada (BOC) | CAD | 8 times/year |
| Swiss National Bank (SNB) | CHF | 4 times/year |`
      },
      {
        heading: "Understanding Central Bank Meetings",
        content: `Each central bank meeting follows a similar structure:

**1. Rate Decision**
The headline number — did they raise, cut, or hold rates? This is the most immediately market-moving event.

- **Rate Hike** → Currency strengthens (higher yield attracts capital)
- **Rate Cut** → Currency weakens (lower yield repels capital)
- **Hold** → Depends on expectations (see below)

**2. The Statement**
The official statement released after the decision. Key phrases to watch:

| Phrase | Meaning | Currency Impact |
|--------|---------|----------------|
| "Inflation remains elevated" | More hikes likely | Bullish |
| "Inflation is moving toward target" | Hikes may pause | Neutral to Bearish |
| "Economic activity has slowed" | Cuts may be coming | Bearish |
| "Data-dependent approach" | No commitment either way | Neutral |
| "Prepared to act as needed" | Ready to hike if necessary | Mildly Bullish |

**3. Press Conference**
The central bank governor's Q&A session. This is where the real information comes out. Tone of voice, specific language choices, and answers to tough questions reveal the true policy direction.

**4. Voting Split**
How many members voted for vs against the decision. A close vote (e.g., 5-4) signals the central bank is divided, increasing uncertainty. A unanimous vote signals strong conviction.

**5. Forward Guidance**
Any hints about future policy direction. This is often more important than the actual decision. Markets react more to *changes in expectations* than to the decision itself.`
      },
      {
        heading: "Policy Stance Spectrum",
        content: `Central bank policy exists on a spectrum from extremely hawkish to extremely dovish:

**HAWKISH** (Currency Positive)
- Focused on fighting inflation
- Raising interest rates or signaling future hikes
- Reducing balance sheet (quantitative tightening)
- Tight labor market concerns

**NEUTRAL**
- Balanced between inflation and growth concerns
- Holding rates steady
- "Data-dependent" language
- No clear directional bias

**DOVISH** (Currency Negative)
- Focused on supporting economic growth
- Cutting interest rates or signaling future cuts
- Expanding balance sheet (quantitative easing)
- Concerned about recession or employment

**How to use the stance spectrum for trading:**

The most profitable currency trades come from **divergences** between central banks. When one central bank is hawkish (raising rates) while another is dovish (cutting rates), the interest rate differential widens, creating a strong directional trend.

*Example:* If the Fed is hawkish (holding rates high) while the BOJ is dovish (keeping rates near zero), USDJPY tends to trend higher because the yield differential favors holding USD over JPY.

**Key Insight:** It is not the absolute rate that matters — it is the **direction and speed of change**. A central bank that is cutting rates slowly is less bearish for its currency than one that is cutting aggressively.`
      },
      {
        heading: "Rate Probabilities and Market Expectations",
        content: `The **rate probability** section shows what the market expects at the next meeting. These probabilities are derived from interest rate futures and overnight index swaps (OIS).

**How to interpret rate probabilities:**

| Probability of Hike | Market Interpretation |
|---------------------|---------------------|
| >80% | Hike is fully priced in — currency may not rally on the actual hike |
| 50-80% | Hike is partially priced in — some upside potential for currency |
| 20-50% | Market is uncertain — high volatility expected around the meeting |
| <20% | Hike is not expected — a surprise hike would cause a sharp rally |

**The "Surprise Factor":**
The biggest currency moves happen when the central bank **surprises** the market. If a rate hike is 95% priced in, the actual hike will barely move the currency. But if the market expects a hold (only 20% chance of hike) and the bank hikes, the currency will surge.

**Trading around central bank meetings:**
1. **Before the meeting:** Check the rate probabilities. If the outcome is >80% priced in, the risk/reward for trading the event is low.
2. **During the meeting:** Watch the statement and press conference for changes in forward guidance.
3. **After the meeting:** The real move often comes 1-3 days later as the market fully digests the implications.

**Pro Tip:** The most tradeable central bank events are when the decision matches expectations BUT the forward guidance shifts. For example, a bank holds rates as expected but changes its language from "data-dependent" to "prepared to act" — this signals a hawkish shift that the market will price in over the following days.`
      },
      {
        heading: "How Central Bank Policy Affects Your Trades",
        content: `**Practical Framework for Using Central Bank Data:**

**Step 1: Identify the Policy Divergence**
Look at the policy stance spectrum. Which central banks are moving in opposite directions? These divergences create the strongest trends.

**Step 2: Check the Timeline**
When is the next meeting for each central bank? If a dovish central bank has a meeting next week, there is risk of further dovish surprises. If a hawkish bank just met, the market has already priced in the latest information.

**Step 3: Align with COT Data**
The best trades are when central bank divergence AND institutional positioning agree. If the Fed is hawkish, the BOJ is dovish, AND COT data shows leveraged funds are net long USD and net short JPY — that is a high-conviction USDJPY long.

**Step 4: Monitor for Shifts**
Central bank policy does not change overnight. But when it does shift, it creates multi-month trends. Watch for:
- Changes in language (from "transitory" to "persistent" inflation)
- Unexpected voting splits
- Revised economic projections
- Changes in quantitative easing/tightening pace

**Common Mistake:** Do not trade based on a single central bank meeting. The real edge comes from understanding the **trajectory** of policy over multiple meetings. One dovish meeting does not mean the bank will cut rates — it might just be acknowledging temporary weakness.`
      }
    ]
  },

  // ─── CB INSTITUTIONAL REPORT ───
  {
    slug: "cb-institutional-report",
    title: "CB Institutional Report",
    subtitle: "Understanding the quarterly central bank analysis report and its trade implications",
    icon: "Building2",
    category: "reports",
    estimatedReadTime: 15,
    sections: [
      {
        heading: "What is the CB Institutional Report?",
        content: `The **Central Banks Institutional Report** is a comprehensive quarterly analysis generated after each central bank meeting cycle. Unlike the Central Banks tracker page (which shows current rates and stances), this report provides **deep institutional-level analysis** of what happened at each meeting and what it means for trading.

The report is generated approximately 8 times per year, aligned with the major central bank meeting cycles. Each report covers all 8 major central banks and synthesizes their decisions into actionable trade recommendations.

**This report answers the questions institutional traders ask:**
- What did each central bank actually signal (beyond the headline)?
- Where are the biggest policy divergences?
- Which currency pairs benefit most from current policy dynamics?
- What trades would institutional desks prioritize?
- What would invalidate the current thesis?`
      },
      {
        heading: "Report Structure Explained",
        content: `The CB Institutional Report follows a structured format with 17 sections:

**Individual Bank Analysis (Sections 1-8):**
Each central bank gets its own detailed analysis covering:
- **Before the Meeting** — What the market expected
- **The Decision** — What actually happened
- **The Tone** — Hawkish, dovish, or neutral language analysis
- **Forward Guidance** — What the bank signaled about future policy
- **What This Means** — Practical implications for the currency

**Synthesis Sections:**
- **Summary Table** — All banks compared side-by-side (decision, tone, surprise level)
- **Currency Ranking** — Strongest to weakest based on policy outlook
- **Biggest Divergences** — Where the real FX trends come from
- **Next Meeting Outlook** — Most likely to hike, cut, or hold
- **Macro Theme** — The overarching theme driving all decisions

**Trading Sections:**
- **Policy Stance Spectrum** — Most bullish to most bearish ranking
- **Three Policy Blocs** — Grouping central banks by policy direction
- **Highest-Probability Trades** — Ranked with full analysis
- **Trade Setup Tiers** — Tier 1 (highest conviction) to Tier 3
- **Time Horizon Table** — Expected duration for each trade
- **Invalidation Factors** — What would make these trades wrong
- **Cross-Pair Probability Ranking** — All pairs ranked by probability
- **Top Trade Recommendation** — "If you had to trade only one"
- **Next Meetings Schedule** — Upcoming central bank dates`
      },
      {
        heading: "How to Use the CB Report in Your Trading",
        content: `**When a new CB report is released:**

1. **Start with the Summary Table** — Get a quick overview of all decisions and tones
2. **Check the Currency Ranking** — See which currencies are strongest/weakest from a policy perspective
3. **Read the Biggest Divergences** — These create the strongest trends
4. **Review the Trade Setup Tiers** — Focus on Tier 1 trades first
5. **Check Invalidation Factors** — Know what would make you wrong
6. **Cross-reference with COT data** — Do institutional positions align with policy direction?

**Integration with other platform tools:**
- Compare the CB report's currency ranking with the COT report's strength ranking
- If both agree (e.g., AUD is strongest in both), that is a very high-conviction signal
- If they disagree, dig deeper — one may be leading the other`
      }
    ]
  },

  // ─── PAIR REPORT CARDS ───
  {
    slug: "pair-report-cards",
    title: "Pair Report Cards",
    subtitle: "In-depth weekly analysis of all 26 currency pairs with fundamentals, scorecards, and seasonality",
    icon: "Layers",
    category: "reports",
    estimatedReadTime: 20,
    sections: [
      {
        heading: "What Are Pair Report Cards?",
        content: `**Pair Report Cards** are comprehensive weekly analysis documents generated for each of the 26 currency pairs tracked on this platform. Each report card provides a complete fundamental and quantitative assessment of a specific pair, covering both weekly and monthly timeframes.

Think of them as a "health check" for each currency pair — they tell you the fundamental condition, momentum, seasonal tendencies, and overall directional bias.

**The 26 pairs are organized into groups:**
- **USD Majors (7):** EURUSD, GBPUSD, USDJPY, USDCHF, USDCAD, AUDUSD, NZDUSD
- **EUR Crosses (6):** EURGBP, EURJPY, EURCHF, EURCAD, EURAUD, EURNZD
- **GBP Crosses (5):** GBPJPY, GBPCHF, GBPCAD, GBPAUD, GBPNZD
- **AUD Crosses (4):** AUDJPY, AUDCAD, AUDCHF, AUDNZD
- **CAD Crosses (2):** CADJPY, CADCHF
- **NZD Crosses (2):** NZDJPY, NZDCHF`
      },
      {
        heading: "Understanding the Fundamentals Comparison Table",
        content: `Each report card starts with a **Fundamentals Comparison Table** that compares the two currencies in the pair across key economic metrics:

| Metric | What It Measures | How It Affects the Pair |
|--------|-----------------|----------------------|
| **GDP Growth** | Economic output growth rate | Higher GDP growth = stronger currency (attracts investment) |
| **Inflation (CPI)** | Rate of price increases | Complex — high inflation may lead to rate hikes (bullish) OR economic damage (bearish) |
| **Wages Growth** | Rate of wage increases | Rising wages = inflationary pressure = potential rate hikes = bullish |
| **Productivity** | Output per worker | Higher productivity = economic efficiency = currency positive |
| **Business Cycle** | Expansion, peak, contraction, trough | Expansion = bullish, Contraction = bearish |

**How to read the table:**
Each metric shows the current value for both the base currency and the quote currency, plus a directional arrow indicating which currency has the advantage. The currency with better fundamentals on more metrics tends to strengthen over time.

**Example:** In the EURGBP report card:
- If EUR GDP is 1.2% and GBP GDP is 0.8%, EUR has the GDP advantage
- If EUR inflation is 2.1% and GBP inflation is 3.5%, GBP has higher inflation (potentially more hawkish BOE)
- The net balance of advantages determines the fundamental bias`
      },
      {
        heading: "The Currency Strength Meter Scorecard",
        content: `The **Strength Meter Scorecard** is the quantitative heart of each report card. It scores each currency on 7 key factors, producing a total score that determines the directional bias.

**The 7 Factors:**

| Factor | Score Range | What It Measures |
|--------|-----------|-----------------|
| **Yield Differentials** | -3 to +3 | Interest rate gap between the two currencies. Wider differential = stronger signal |
| **Economic Surprises** | -3 to +3 | Are economic data releases beating or missing expectations? Positive surprises = bullish |
| **Risk Sentiment** | -3 to +3 | Is the market in risk-on or risk-off mode? Affects high-yield vs safe-haven currencies |
| **Flows** | -3 to +3 | Capital flow direction based on COT positioning and fund flows |
| **Inflation Trajectories** | -3 to +3 | Direction of inflation — rising inflation may trigger rate hikes |
| **Rate Expectations** | -3 to +3 | Market pricing of future rate changes (OIS curves) |
| **Intermarket Correlations** | -3 to +3 | How related markets (equities, bonds, commodities) are moving |

**Total Score Interpretation:**

| Total Score | Bias | Meaning |
|------------|------|---------|
| +10 to +21 | Strong BULLISH | Very high conviction long signal |
| +4 to +9 | Moderate BULLISH | Good long setup, look for confirmation |
| -3 to +3 | NEUTRAL | No clear edge, avoid or wait |
| -9 to -4 | Moderate BEARISH | Good short setup, look for confirmation |
| -21 to -10 | Strong BEARISH | Very high conviction short signal |

**Pro Tip:** Pay attention to which factors are driving the score. A score of +8 where all 7 factors are slightly positive is less reliable than a score of +8 where 3 factors are strongly positive (+3 each) and 4 are slightly negative. Concentrated strength in a few factors often signals a cleaner trade.`
      },
      {
        heading: "Seasonal Tendency Analysis",
        content: `**Seasonality** refers to historical patterns in currency pair movements during specific times of the year. These patterns are driven by recurring economic events, fiscal year-end flows, and institutional behavior.

**Why seasonality matters:**
- Certain months consistently show bullish or bearish tendencies for specific pairs
- Seasonal patterns are not guarantees but provide a statistical edge
- When seasonality aligns with fundamentals and positioning, the probability of success increases significantly

**How to read the seasonal analysis:**
Each report card shows the historical tendency for the current week and month:
- **Bullish tendency** — The pair has historically risen during this period in most years
- **Bearish tendency** — The pair has historically fallen during this period
- **Neutral/Mixed** — No clear historical pattern

**Common seasonal patterns in FX:**

| Period | Pattern | Reason |
|--------|---------|--------|
| January | USD weakness | Portfolio rebalancing, risk-on flows |
| March | JPY strength | Japanese fiscal year-end repatriation |
| April-May | EUR strength | European economic recovery seasonal |
| June | Mixed | Mid-year portfolio adjustments |
| August | Low volatility | Summer holidays, thin liquidity |
| September | Trend reversals | Return from summer, new positioning |
| October-November | Risk-on | Year-end rally positioning |
| December | USD strength | Year-end dollar demand, funding needs |

**Important caveat:** Seasonality should NEVER be used as a standalone trading signal. It is a **confirmation tool** — use it to add confidence to trades that are already supported by fundamentals and positioning data.`
      },
      {
        heading: "Reading the Conclusion and Price Targets",
        content: `Each report card ends with a **Conclusion** section that synthesizes all the analysis into actionable guidance:

**Weekly Conclusion:**
- Overall directional bias for the coming week
- Key price levels to watch (support and resistance)
- Specific entry/exit recommendations
- Risk factors that could invalidate the thesis

**Monthly Conclusion:**
- Broader directional outlook for the coming month
- Range targets (expected high and low)
- Key events that could shift the outlook
- Position sizing guidance based on conviction level

**How to use conclusions in your trading:**
1. Check if the weekly and monthly conclusions agree — if both are bullish, conviction is higher
2. Use the price targets as reference points, not exact levels
3. Always check the risk factors — know what would make you wrong before entering
4. Compare conclusions across related pairs (e.g., if EURUSD and EURGBP are both bullish EUR, that is a stronger signal than just one pair)`
      }
    ]
  },

  // ─── TRADING BIAS ───
  {
    slug: "trading-bias",
    title: "Trading Bias Signals",
    subtitle: "How to interpret and act on LONG, SHORT, and NEUTRAL directional signals",
    icon: "TrendingUp",
    category: "analysis-tools",
    estimatedReadTime: 10,
    sections: [
      {
        heading: "What Are Trading Bias Signals?",
        content: `The **Trading Bias** page provides quick, at-a-glance directional signals for major currency pairs. Each pair is assigned one of three biases:

| Bias | Color | Meaning |
|------|-------|---------|
| **LONG** | Green | Institutional positioning favors buying this pair |
| **SHORT** | Red | Institutional positioning favors selling this pair |
| **NEUTRAL** | Gray | No clear directional edge — avoid or wait |

These biases are derived from the latest COT report analysis and represent the **net institutional view** on each pair.`
      },
      {
        heading: "How Trading Bias Is Calculated",
        content: `The bias for each pair is determined by combining multiple factors:

1. **COT Net Positioning** — Are leveraged funds net long or short the base currency vs the quote currency?
2. **Week-over-Week Change** — Is the positioning improving or deteriorating?
3. **Strength Rankings** — Where do the two currencies rank relative to each other?
4. **Directional Matrix Probability** — What probability does the matrix assign?

**The algorithm:**
- If the base currency ranks significantly higher than the quote currency in strength rankings, AND the directional matrix shows >65% bullish probability → **LONG**
- If the quote currency ranks significantly higher than the base currency, AND the matrix shows >65% bearish probability → **SHORT**
- Otherwise → **NEUTRAL**

**Important:** A NEUTRAL signal does not mean the pair will not move. It means the institutional data does not provide a clear edge. In these cases, other factors (technicals, event risk) may drive the pair.`
      },
      {
        heading: "Using Trading Bias in Your Daily Routine",
        content: `**Quick Scan Method:**
1. Open the Trading Bias page every Monday morning
2. Identify all LONG and SHORT signals
3. Cross-reference with your technical analysis
4. Only trade pairs where fundamental bias AND technical setup agree

**Filtering for Best Trades:**
- Focus on pairs with the strongest reasoning (read the text below each card)
- Pairs where both currencies are moving in opposite directions are strongest
- Avoid pairs where the bias just changed from the previous week — wait for confirmation

**Risk Management:**
- LONG/SHORT signals are not entry signals — they tell you the direction, not the timing
- Use technical analysis to find entry points within the directional bias
- If a LONG signal pair pulls back to support, that is a higher-probability entry than chasing a rally
- If a SHORT signal pair rallies to resistance, that is a better short entry than selling into a decline

**When to Ignore the Bias:**
- Major event risk (NFP, central bank meeting) can override positioning
- If the bias conflicts with a clear technical trend, wait for alignment
- During low-liquidity periods (holidays, August), positioning signals are less reliable`
      }
    ]
  },

  // ─── MARKET SENTIMENT ───
  {
    slug: "market-sentiment",
    title: "Market Sentiment & Risk Appetite",
    subtitle: "Understanding Risk-On/Risk-Off dynamics, VIX, and how sentiment drives currency flows",
    icon: "Activity",
    category: "analysis-tools",
    estimatedReadTime: 15,
    sections: [
      {
        heading: "What is Market Sentiment?",
        content: `**Market sentiment** refers to the overall attitude of investors toward risk. At any given time, the market is either in a **Risk-On** or **Risk-Off** environment, and this has a direct impact on which currencies strengthen and which weaken.

**Risk-On Environment:**
- Investors are confident and willing to take risk
- Money flows into higher-yielding assets (stocks, emerging market currencies, commodity currencies)
- **Winners:** AUD, NZD, CAD, GBP, EUR, emerging market currencies
- **Losers:** USD, JPY, CHF (safe havens)

**Risk-Off Environment:**
- Investors are fearful and seeking safety
- Money flows into safe-haven assets (government bonds, gold, safe-haven currencies)
- **Winners:** USD, JPY, CHF, Gold
- **Losers:** AUD, NZD, CAD, emerging market currencies

**Why this matters for FX trading:**
Understanding the current risk environment helps you filter your trades. In a strong Risk-On environment, shorting AUDJPY (selling a risk currency against a safe haven) is fighting the tide. In Risk-Off, buying NZDUSD (buying a risk currency against a safe haven) is equally dangerous.`
      },
      {
        heading: "The VIX — Fear Gauge Explained",
        content: `The **VIX** (CBOE Volatility Index) is often called the "fear gauge" of the market. It measures expected volatility in the S&P 500 over the next 30 days.

**VIX Levels and Their Meaning:**

| VIX Level | Market State | FX Impact |
|-----------|-------------|-----------|
| **Below 15** | Complacent / Low fear | Risk-On, carry trades work well, low FX volatility |
| **15-20** | Normal / Mild caution | Neutral, normal FX conditions |
| **20-25** | Elevated fear | Risk-Off building, safe havens start to strengthen |
| **25-30** | High fear | Strong Risk-Off, JPY and CHF rallying |
| **Above 30** | Panic / Crisis | Extreme Risk-Off, all risk assets selling off |
| **Above 40** | Market crisis | Extreme moves, liquidity dries up, spreads widen |

**How to use VIX in FX trading:**

1. **VIX Spikes** — When VIX jumps sharply (>20% in a day), immediately check your risk exposure. If you are long risk currencies (AUD, NZD), consider reducing position size.

2. **VIX Trend** — A gradually rising VIX signals building fear. This is often a better signal than a single spike, as it indicates sustained risk aversion.

3. **VIX Mean Reversion** — VIX tends to revert to its mean (~18-20). After a spike above 30, it usually comes back down. This mean reversion often coincides with risk currencies recovering.

4. **VIX and JPY** — There is a strong inverse correlation between VIX and USDJPY. When VIX rises, USDJPY tends to fall (JPY strengthens as a safe haven). This is one of the most reliable correlations in FX.`
      },
      {
        heading: "USD Index and Its Role in Sentiment",
        content: `The **US Dollar Index (DXY)** measures the value of the USD against a basket of 6 major currencies (EUR 57.6%, JPY 13.6%, GBP 11.9%, CAD 9.1%, SEK 4.2%, CHF 3.6%).

**Why the USD Index matters:**
The USD is the world's reserve currency and the most traded currency. Its direction affects virtually every currency pair.

**USD Strength Scenarios:**

| DXY Direction | Typical Cause | FX Impact |
|--------------|---------------|-----------|
| **Rising DXY** | Fed hawkish, Risk-Off, US economic outperformance | EURUSD falls, GBPUSD falls, USDJPY rises |
| **Falling DXY** | Fed dovish, Risk-On, global recovery | EURUSD rises, GBPUSD rises, USDJPY falls |
| **Stable DXY** | Mixed signals, range-bound | Cross pairs become more interesting |

**The "Dollar Smile" Theory:**
The USD tends to strengthen in two opposite scenarios:
1. **US economy is very strong** (growth outperformance → capital inflows)
2. **Global crisis** (flight to safety → USD demand as reserve currency)

The USD tends to weaken when:
3. **Global economy is growing steadily** (risk-on → money flows out of USD to higher-yielding currencies)

This creates a "smile" shape when you plot USD strength against global economic conditions.`
      },
      {
        heading: "Key Sentiment Indicators Panel",
        content: `The Market Sentiment page displays several key indicators:

**S&P 500:**
The benchmark US equity index. Rising S&P 500 = Risk-On. Falling S&P 500 = Risk-Off. The correlation between equities and risk currencies (AUD, NZD) is one of the strongest in financial markets.

**Gold:**
Traditional safe-haven asset. Rising gold often signals:
- Inflation fears (gold as inflation hedge)
- Geopolitical risk (flight to safety)
- USD weakness (gold is priced in USD)

**Bond Yields (US 10-Year):**
Rising yields = expectations of higher rates or inflation = USD positive
Falling yields = expectations of lower rates or recession = USD negative

**Practical Sentiment Framework:**
Before entering any trade, check the sentiment dashboard:

1. Is VIX above or below 20?
2. Is the S&P 500 trending up or down?
3. Is the USD Index strengthening or weakening?

If all three point in the same direction (e.g., VIX low, S&P rising, USD falling = Risk-On), trade in that direction. If they conflict, reduce position size or wait for clarity.`
      }
    ]
  },

  // ─── FUNDAMENTALS SCORECARD ───
  {
    slug: "fundamentals-scorecard",
    title: "Fundamentals Scorecard",
    subtitle: "How trade balance, GDP, inflation, and other economic metrics determine currency value",
    icon: "BarChart3",
    category: "analysis-tools",
    estimatedReadTime: 15,
    sections: [
      {
        heading: "What is the Fundamentals Scorecard?",
        content: `The **Fundamentals Scorecard** compares the macroeconomic health of different currencies using key economic indicators. It provides a quantitative framework for assessing which currencies are fundamentally strong and which are weak.

**Why fundamentals matter:**
While COT data shows short-term positioning and central bank policy drives medium-term trends, **fundamentals determine long-term currency value**. A currency backed by a strong economy with healthy trade surpluses, low debt, and growing GDP will tend to appreciate over time.

The scorecard compares 8 major currencies across multiple dimensions, producing an overall score that ranks them from strongest to weakest fundamentally.`
      },
      {
        heading: "Understanding Each Metric",
        content: `**Trade Balance:**
The difference between a country's exports and imports.
- **Surplus** (exports > imports) = Currency positive — foreign buyers need to purchase the domestic currency to pay for goods
- **Deficit** (imports > exports) = Currency negative — domestic buyers sell their currency to buy foreign goods
- *Key example:* Japan traditionally runs trade surpluses, supporting JPY. The US runs deficits, creating structural USD selling pressure.

**Current Account:**
A broader measure than trade balance — includes trade in goods, services, income from investments, and transfers.
- A country with a current account surplus is a net lender to the world (currency positive)
- A country with a current account deficit is a net borrower (currency negative)

**GDP Growth:**
The rate at which the economy is growing.
- Higher GDP growth attracts foreign investment (currency positive)
- Slowing GDP growth signals economic weakness (currency negative)
- *Important:* It is the **relative** growth rate that matters. If EUR GDP is 1.5% and USD GDP is 2.5%, that favors USD even though both are growing.

**Inflation (CPI):**
The rate of price increases in the economy.
- Moderate inflation (near central bank target of ~2%) is healthy
- High inflation erodes purchasing power but may trigger rate hikes (mixed impact)
- Deflation or very low inflation signals economic weakness

**Debt-to-GDP Ratio:**
Total government debt as a percentage of GDP.
- Lower ratio = more fiscal flexibility = currency positive
- Higher ratio = fiscal risk = currency negative (especially during crises)
- *Key thresholds:* Below 60% is healthy, 60-90% is manageable, above 100% is concerning, above 150% is dangerous

**Foreign Direct Investment (FDI):**
The amount of foreign capital flowing into a country for long-term investment.
- High FDI = foreign confidence in the economy = currency positive
- Declining FDI = reduced foreign interest = currency negative`
      },
      {
        heading: "How Fundamentals Influence Currency Charts",
        content: `Fundamentals work on different timeframes:

**Short-term (days to weeks):**
Fundamentals have limited direct impact. Price is driven by positioning, sentiment, and event risk. However, fundamental surprises (e.g., GDP much better than expected) can cause sharp moves.

**Medium-term (weeks to months):**
Fundamentals start to matter more. A country with improving fundamentals will see its currency gradually strengthen as investors adjust their portfolios.

**Long-term (months to years):**
Fundamentals are the dominant driver. Currencies of countries with strong economies, healthy finances, and attractive yields tend to appreciate over time.

**Practical Application:**

| Scenario | Fundamental Signal | Trading Implication |
|----------|-------------------|-------------------|
| Country A has rising GDP, falling unemployment, trade surplus | Strong fundamentals | Look for long opportunities on this currency |
| Country B has falling GDP, rising debt, trade deficit | Weak fundamentals | Look for short opportunities on this currency |
| Both countries have similar fundamentals | Neutral | Focus on other factors (COT, central banks, technicals) |

**The Scorecard Comparison:**
When you select two currencies on the Fundamentals page, the scorecard shows a side-by-side comparison with an overall score. The currency with the higher score has stronger fundamentals. Use this to:
1. Confirm or challenge your directional bias from COT data
2. Identify pairs where fundamentals strongly favor one direction
3. Avoid trades where you are fighting the fundamental trend`
      },
      {
        heading: "Combining Fundamentals with Other Analysis",
        content: `**The Confluence Framework:**

The highest-probability trades occur when multiple analysis methods agree:

| Factor | Bullish Signal | Bearish Signal |
|--------|---------------|----------------|
| **COT Positioning** | Net long base currency | Net short base currency |
| **Central Bank Policy** | Base currency bank is hawkish | Quote currency bank is hawkish |
| **Fundamentals** | Base currency has higher score | Quote currency has higher score |
| **Sentiment** | Risk-On for risk currencies | Risk-Off for safe havens |
| **Seasonality** | Historical bullish tendency | Historical bearish tendency |

**Scoring your trade ideas:**
- 5/5 factors agree = Highest conviction — full position size
- 4/5 factors agree = High conviction — standard position size
- 3/5 factors agree = Moderate conviction — reduced position size
- 2/5 or fewer = Low conviction — avoid or paper trade only

**Remember:** No single factor is sufficient on its own. The edge comes from combining multiple independent signals that all point in the same direction.`
      }
    ]
  },

  // ─── SEASONALITY ───
  {
    slug: "seasonality",
    title: "Seasonality in Currency Markets",
    subtitle: "Historical patterns, why they occur, and how to use them as a confirmation tool",
    icon: "Calendar",
    category: "advanced",
    estimatedReadTime: 14,
    sections: [
      {
        heading: "What is Seasonality?",
        content: `**Seasonality** refers to recurring patterns in financial markets that tend to repeat at the same time each year. In currency markets, these patterns are driven by:

1. **Fiscal year-end flows** — Companies and governments repatriate profits at year-end
2. **Trade flows** — Agricultural exports, energy imports, and tourism follow seasonal cycles
3. **Portfolio rebalancing** — Institutional investors adjust allocations at quarter-end
4. **Holiday effects** — Reduced liquidity during major holidays affects price behavior
5. **Central bank meeting cycles** — Predictable timing creates recurring patterns
6. **Tax payment cycles** — Corporate and individual tax deadlines create currency demand

**Important distinction:** Seasonality is a **statistical tendency**, not a guarantee. A seasonal pattern that has occurred 70% of the time over the past 20 years still fails 30% of the time. Always use seasonality as a confirmation tool, never as a standalone signal.`
      },
      {
        heading: "Major Seasonal Patterns in FX",
        content: `**January Effect — USD Weakness:**
The US Dollar tends to weaken in January as global investors deploy new capital allocations. After year-end USD demand (for repatriation and funding), the selling pressure eases and risk appetite returns.
- *Best pairs:* EURUSD long, AUDUSD long, NZDUSD long

**March — JPY Strength (Japanese Fiscal Year-End):**
Japan's fiscal year ends on March 31. Japanese corporations repatriate overseas profits back to JPY, creating significant buying pressure.
- *Best pairs:* USDJPY short, EURJPY short, AUDJPY short

**April-May — EUR Strength:**
European economic data tends to improve in spring, and the ECB's policy cycle often brings hawkish surprises in Q2.
- *Best pairs:* EURUSD long, EURGBP long

**June — Quarter-End Rebalancing:**
Portfolio managers rebalance at quarter-end, creating choppy, unpredictable price action. Volatility often spikes.
- *Strategy:* Reduce position sizes, wait for clear direction

**July-August — Summer Doldrums:**
Thin liquidity as European and American traders go on holiday. Ranges narrow, but sudden moves can be exaggerated due to low liquidity.
- *Strategy:* Trade smaller, use wider stops, avoid exotic pairs

**September — "Back to School" Volatility:**
Traders return from summer and establish new positions. September often sees trend reversals as fresh capital enters the market.
- *Strategy:* Watch for new trends forming, be ready to act

**October-November — Risk-On Rally:**
Historically the strongest period for equities and risk currencies. Year-end performance pressure drives institutional buying.
- *Best pairs:* AUDUSD long, NZDUSD long, USDJPY long

**December — USD Strength:**
Year-end USD funding demand, repatriation flows, and reduced liquidity tend to support the Dollar.
- *Best pairs:* EURUSD short, GBPUSD short`
      },
      {
        heading: "How to Use Seasonality in Your Trading",
        content: `**Step 1: Check the Seasonal Tendency**
Before entering any trade, check the seasonal analysis in the Pair Report Card for the current week and month.

**Step 2: Confirm with Fundamentals**
If seasonality says EURUSD tends to rise in April AND fundamentals are EUR-positive AND COT data shows EUR net longs increasing — that is a strong confluence.

**Step 3: Use as a Tiebreaker**
When your other analysis is inconclusive (e.g., COT is neutral, central banks are balanced), seasonality can tip the scales in favor of one direction.

**Step 4: Adjust Position Sizing**
- Seasonality aligns with your trade → Standard or increased position size
- Seasonality conflicts with your trade → Reduced position size or wider stops
- No clear seasonal pattern → Ignore seasonality for this trade

**Common Mistakes with Seasonality:**
1. **Trading seasonality alone** — Never enter a trade based solely on "it usually goes up in March"
2. **Ignoring the current macro environment** — A global crisis overrides any seasonal pattern
3. **Using too short a lookback period** — Seasonal patterns need at least 10-15 years of data to be statistically meaningful
4. **Forgetting about sample size** — A pattern that occurred in 8 out of 10 years is more reliable than one that occurred in 12 out of 20 years (80% vs 60%)`
      }
    ]
  },

  // ─── HIGH PROBABILITY SETUPS ───
  {
    slug: "high-probability-setups",
    title: "High Probability Trade Setups",
    subtitle: "Understanding tier-based probability scoring and how to select the best trades",
    icon: "Target",
    category: "advanced",
    estimatedReadTime: 12,
    sections: [
      {
        heading: "What Are High Probability Trade Setups?",
        content: `The **High Probability Trade Setups** section identifies the best trading opportunities based on the confluence of multiple analysis factors. Each setup is assigned a **tier** based on its probability of success:

| Tier | Probability | Meaning | Position Sizing |
|------|------------|---------|-----------------|
| **Tier 1** | 85-100% | Highest conviction — multiple strong signals align | Full position (2-3% risk) |
| **Tier 2** | 70-84% | High conviction — most signals align with minor conflicts | Standard position (1-2% risk) |
| **Tier 3** | 55-69% | Moderate conviction — some signals align but notable conflicts exist | Reduced position (0.5-1% risk) |

**How tiers are determined:**
Each trade setup is scored across 5 dimensions:
1. COT positioning alignment (0-20 points)
2. Central bank policy divergence (0-20 points)
3. Fundamental scorecard differential (0-20 points)
4. Seasonal tendency (0-20 points)
5. Directional matrix probability (0-20 points)

Total score out of 100 determines the tier.`
      },
      {
        heading: "Anatomy of a Trade Setup",
        content: `Each high probability setup includes:

**1. Pair and Direction**
The specific currency pair and whether to go LONG or SHORT.

**2. Probability Score**
The calculated probability based on the multi-factor analysis.

**3. Reasoning**
A detailed explanation of why this trade has a high probability, including:
- What COT data shows for both currencies
- How central bank policy supports the direction
- Fundamental advantages of one currency over the other
- Seasonal tendencies for the current period

**4. Key Levels**
Suggested entry zones, stop-loss levels, and take-profit targets. These are derived from the analysis, not from technical chart patterns.

**5. Risk Factors**
What could go wrong — upcoming events, data releases, or positioning extremes that could invalidate the setup.

**6. Time Horizon**
Expected duration of the trade — is this a 1-week scalp or a 4-week swing trade?`
      },
      {
        heading: "How to Execute High Probability Setups",
        content: `**Step-by-Step Execution Framework:**

**1. Review the Setup**
Read the full reasoning. Do you understand why this trade has a high probability? If not, skip it — never trade something you do not understand.

**2. Check Your Portfolio**
Do you already have exposure to the same currencies? If you are already long EURUSD and the setup recommends long EURGBP, you have concentrated EUR exposure. Consider the correlation.

**3. Wait for Entry**
The setup gives you the direction, but timing matters. Use your technical analysis to find an optimal entry:
- For LONG setups: Wait for a pullback to support or a bullish reversal pattern
- For SHORT setups: Wait for a rally to resistance or a bearish reversal pattern

**4. Set Your Risk**
- Tier 1: Risk up to 2-3% of account per trade
- Tier 2: Risk up to 1-2% of account per trade
- Tier 3: Risk up to 0.5-1% of account per trade
- Never risk more than 5% total across all open positions

**5. Manage the Trade**
- Move stop to breakeven after price moves 1:1 in your favor
- Take partial profits at the first target
- Let the remainder run toward the full target
- Exit immediately if a risk factor materializes (e.g., surprise central bank decision)

**6. Review and Learn**
After the trade closes, compare the outcome with the setup's predictions. Did the reasoning play out? What could be improved? This feedback loop is how you develop as a trader.`
      }
    ]
  },

  // ─── DATA REQUIREMENTS ───
  {
    slug: "data-and-methodology",
    title: "Data Sources & Methodology",
    subtitle: "Where the data comes from, how it is processed, and the AI analysis methodology",
    icon: "Database",
    category: "advanced",
    estimatedReadTime: 10,
    sections: [
      {
        heading: "Data Sources",
        content: `This platform uses exclusively **free, publicly available data sources** to ensure transparency and accessibility:

| Data | Source | Update Frequency | Lag |
|------|--------|-----------------|-----|
| COT Positioning | CFTC Traders in Financial Futures (TFF) via Socrata API | Weekly (Friday 3:30 PM ET) | 3 days (Tuesday close) |
| Central Bank Rates | Official central bank announcements | After each meeting | Real-time |
| GDP, Inflation, Trade Balance | Public economic databases | Quarterly/Monthly | 1-3 months |
| VIX | CBOE (via market data feeds) | Real-time during market hours | None |
| USD Index (DXY) | ICE (via market data feeds) | Real-time during market hours | None |
| S&P 500 | NYSE (via market data feeds) | Real-time during market hours | None |

**CFTC Data Specifics:**
The CFTC COT data is accessed via the Socrata Open Data API (SODA). The specific dataset used is the **Traders in Financial Futures (TFF)** report (dataset ID: gpe5-46if), which provides the most relevant breakdown for currency trading analysis.

**Data Integrity:**
- All data is fetched directly from primary sources (no third-party intermediaries)
- Raw data is stored in the database for audit and historical comparison
- Any data processing or transformation is documented in the analysis`
      },
      {
        heading: "AI Analysis Methodology",
        content: `The platform uses **Large Language Model (LLM) analysis** to generate institutional-quality reports. Here is how it works:

**Input Data:**
The LLM receives structured data including:
- Raw COT positioning numbers (longs, shorts, net position, changes)
- Central bank rates, stances, and recent decisions
- Macroeconomic indicators for all 8 major currencies
- Historical seasonal patterns

**Analysis Process:**
1. **Data Interpretation** — The LLM interprets the raw numbers in context (e.g., "EUR net longs increased by 15,000 contracts, the largest weekly increase in 3 months")
2. **Pattern Recognition** — Identifies significant patterns (e.g., "This is the third consecutive week of JPY short-covering, suggesting a trend reversal")
3. **Cross-Market Analysis** — Connects data across instruments (e.g., "Rising gold + falling yields + increasing JPY longs = classic risk-off positioning")
4. **Probability Assessment** — Assigns directional probabilities based on the confluence of signals
5. **Trade Recommendation** — Generates specific trade setups with entry, stop, and target levels

**Limitations:**
- The LLM does not have access to real-time price data or technical chart patterns
- Analysis is based on positioning and fundamental data, not price action
- Probabilities are estimates based on historical patterns, not guarantees
- The model may occasionally produce analysis that conflicts with current market conditions

**Best Practice:** Always cross-reference the AI analysis with your own market knowledge and technical analysis. The AI provides the fundamental and positioning framework; you provide the execution timing.`
      },
      {
        heading: "Report Generation Schedule",
        content: `**Automated Report Generation:**

| Report Type | Schedule | Trigger |
|-------------|----------|---------|
| COT Leveraged Funds Report | Every Saturday 6:00 AM UTC | New CFTC data release |
| Pair Report Cards (all 26) | Every Saturday 7:00 AM UTC | After COT report generation |
| CB Institutional Report | After each meeting cycle (~8x/year) | Central bank meeting completion |

**Manual Generation:**
Admin users can also manually trigger report generation at any time from the respective report pages. This is useful for:
- Generating reports after a mid-week data revision
- Creating ad-hoc analysis for specific pairs
- Testing the system after configuration changes

**Archive Policy:**
All generated reports are automatically archived and accessible through the Archive pages. Reports are never deleted — you can always go back and compare current positioning with any historical period.`
      }
    ]
  },
  // ─── ANALYSIS TOOLS ───
  {
    slug: "economic-calendar",
    title: "Economic Calendar Guide",
    subtitle: "How to use the live economic calendar to time your trades around high-impact events",
    icon: "Calendar",
    category: "analysis-tools",
    estimatedReadTime: 8,
    sections: [
      {
        heading: "What is the Economic Calendar?",
        content: `The **Economic Calendar** in COT Analyzer displays live economic events sourced from ForexFactory, refreshed every 30 minutes. It shows upcoming data releases and central bank announcements that can move currency markets significantly.

The calendar covers all major G8 currencies: USD, EUR, GBP, JPY, AUD, CAD, NZD, and CHF.

| Impact Level | Color | Examples |
|-------------|-------|----------|
| High | Red | NFP, CPI, Rate Decisions, GDP |
| Medium | Yellow | PMI, Trade Balance, Employment |
| Low | Grey | Minor speeches, minor data |`
      },
      {
        heading: "How to Read the Calendar",
        content: `Each event shows four key data points:

- **Previous** — The last reported value for this indicator
- **Forecast** — Market consensus expectation
- **Actual** — The released figure (shown after announcement)
- **Impact** — Expected market volatility level

**Reading the Actual vs Forecast:**
- **Actual > Forecast** = Positive surprise (usually bullish for that currency)
- **Actual < Forecast** = Negative surprise (usually bearish for that currency)
- **Actual = Forecast** = No surprise (muted reaction)

The most important comparison is **Actual vs Forecast**, not Actual vs Previous. Markets price in the forecast, so only deviations from expectations cause significant moves.`
      },
      {
        heading: "Trading Around High-Impact Events",
        content: `**Before the Event:**
1. Identify high-impact events for the week on Monday morning
2. Check the forecast vs previous to understand market expectations
3. Avoid entering new positions 30 minutes before major releases
4. Consider reducing position size on open trades if a major event is imminent

**During the Event:**
- Spreads widen significantly around major releases
- Price can spike in both directions before settling
- Wait for the initial spike to complete before entering

**After the Event:**
- Compare Actual vs Forecast to determine the directional bias
- Combine with COT positioning data for higher-probability entries
- A positive surprise on USD data + COT showing USD longs = strong USD trade

**Key Events to Watch:**
| Event | Currency | Typical Impact |
|-------|----------|----------------|
| Non-Farm Payrolls (NFP) | USD | Very High |
| CPI (Inflation) | All | Very High |
| Rate Decisions | All | Very High |
| GDP | All | High |
| PMI Manufacturing | All | Medium-High |`
      },
      {
        heading: "Combining Calendar with COT Analysis",
        content: `The most powerful trading approach combines **calendar events with COT positioning**:

**Step 1:** Check COT data — Is the institutional bias bullish or bearish on a currency?
**Step 2:** Look at the calendar — Is there an upcoming event that could confirm or deny that bias?
**Step 3:** If the event confirms the COT bias, it creates a high-probability setup

**Example:**
- COT data shows EUR longs increasing (bullish EUR)
- Upcoming Eurozone CPI is forecast at 2.5% vs previous 2.3%
- If CPI comes in at 2.7% (beat), this confirms EUR bullishness
- This is a high-probability EUR/USD long setup

Conversely, if COT shows EUR longs but CPI misses badly, the institutional positioning may unwind — this is a warning signal to avoid EUR longs.`
      }
    ]
  },
  {
    slug: "correlation-heatmap",
    title: "Correlation Heatmap Guide",
    subtitle: "Understanding currency correlations to manage risk and build diversified trade portfolios",
    icon: "Grid3X3",
    category: "analysis-tools",
    estimatedReadTime: 7,
    sections: [
      {
        heading: "What is Currency Correlation?",
        content: `**Correlation** measures how two currency pairs move in relation to each other over a given period. The COT Analyzer calculates a **3-month rolling correlation matrix** for all 26 major currency pairs using live market data.

Correlation values range from **-1.0 to +1.0**:

| Value | Meaning | Color |
|-------|---------|-------|
| +0.8 to +1.0 | Very strong positive | Dark green |
| +0.5 to +0.8 | Moderate positive | Medium green |
| +0.2 to +0.5 | Weak positive | Light green |
| -0.2 to +0.2 | No correlation | Grey |
| -0.5 to -0.2 | Weak negative | Light red |
| -0.8 to -0.5 | Moderate negative | Medium red |
| -1.0 to -0.8 | Very strong negative | Dark red |`
      },
      {
        heading: "Why Correlations Matter for Risk Management",
        content: `**The Core Risk Problem:**
If you hold two highly correlated positions, you are effectively doubling your risk exposure even though you think you have two separate trades.

**Example of Hidden Risk:**
- You go long EURUSD (betting USD weakens)
- You also go long GBPUSD (also betting USD weakens)
- EURUSD and GBPUSD have a correlation of +0.85
- This means you have **double exposure to USD weakness**
- If USD strengthens unexpectedly, both trades lose simultaneously

**The Solution:**
- Check the correlation heatmap before opening new positions
- If two pairs have correlation > 0.7, treat them as one trade for risk sizing
- Diversify by selecting pairs with low or negative correlation`
      },
      {
        heading: "Using Correlations to Confirm Macro Themes",
        content: `Correlations can also be used to **confirm macro themes** and validate your analysis:

**USD Weakness Theme:**
- EURUSD going up + GBPUSD going up + AUDUSD going up
- All three should be positively correlated (they all move against USD)
- If one pair is diverging from the others, investigate why

**Safe Haven Flows:**
- During risk-off events, JPY and CHF strengthen
- USDJPY and USDCHF should be positively correlated (both USD/safe-haven)
- If this correlation breaks down, it signals unusual market dynamics

**Building a Diversified Portfolio:**
1. Select your primary trade direction (e.g., long EUR)
2. Check which pairs have low correlation with EURUSD
3. Add a second trade from a low-correlation pair
4. This gives you two independent sources of return`
      },
      {
        heading: "Practical Correlation Rules",
        content: `**Rules for Using the Correlation Heatmap:**

**Rule 1: The 0.7 Threshold**
Never hold more than one position in pairs with correlation > 0.7 without adjusting your risk size accordingly.

**Rule 2: Hedge with Negative Correlation**
If you must hold two correlated positions, look for a negatively correlated pair to hedge. For example, if long EURUSD and long GBPUSD, consider a small short USDCHF as a hedge.

**Rule 3: Correlation Changes Over Time**
Correlations are not static. A pair that was highly correlated 3 months ago may have decoupled due to diverging monetary policy. Always check current correlation, not historical assumptions.

**Rule 4: Use with COT Data**
If COT data shows institutional buying of EUR and GBP simultaneously, and these pairs are highly correlated, this is a strong confirmation of USD weakness — not a reason to trade both pairs.`
      }
    ]
  },
  {
    slug: "signal-history",
    title: "Signal History & Track Record",
    subtitle: "How to use the signal history module to evaluate performance and improve your trading",
    icon: "History",
    category: "analysis-tools",
    estimatedReadTime: 6,
    sections: [
      {
        heading: "What is the Signal History Module?",
        content: `The **Signal History** module is a transparent track record system that logs all trading signals generated by the COT Analyzer platform. It provides:

- **Historical signals** with entry/exit prices and outcomes
- **Win rate statistics** broken down by tier, pair, and time period
- **Performance metrics** including average pips gained/lost
- **Pending signals** that are still open and awaiting resolution

This module serves as both a **performance accountability tool** and a **learning resource** for students to understand which types of setups have the highest historical success rate.`
      },
      {
        heading: "Understanding Signal Tiers",
        content: `All signals are classified into three tiers based on conviction level:

| Tier | Description | Typical Win Rate |
|------|-------------|------------------|
| **Tier 1** | Highest conviction — multiple confirming factors | Target: >65% |
| **Tier 2** | Moderate conviction — 2-3 confirming factors | Target: >55% |
| **Tier 3** | Lower conviction — 1-2 confirming factors | Target: >50% |

**What makes a Tier 1 signal?**
- COT positioning strongly aligned with direction
- Central bank policy supports the bias
- Fundamentals scorecard confirms the view
- Seasonal patterns align
- Risk-on/risk-off environment is favorable

Focus your largest position sizes on Tier 1 signals and use smaller sizes for Tier 2 and 3.`
      },
      {
        heading: "Reading the Statistics",
        content: `The statistics panel shows key performance metrics:

**Win Rate:** Percentage of closed signals that were profitable
- > 60% = Excellent
- 50-60% = Good
- < 50% = Review your criteria

**Average Pips:** Mean pips gained across all closed signals
- Positive average = System is generating value
- Negative average = System needs adjustment

**Profit Factor:** Total winning pips / Total losing pips
- > 1.5 = Strong system
- 1.0-1.5 = Acceptable
- < 1.0 = Losing system

**Important:** Win rate alone does not determine profitability. A system with 40% win rate but 3:1 reward-to-risk ratio is more profitable than a 70% win rate system with 1:2 reward-to-risk.`
      },
      {
        heading: "Using Signal History to Improve Your Trading",
        content: `**Pattern Recognition:**
1. Filter signals by pair — which pairs have the highest win rate?
2. Filter by tier — confirms that Tier 1 signals outperform Tier 2/3
3. Look for seasonal patterns — are certain months consistently better?

**Learning from Losses:**
- Review losing signals to identify common factors
- Did the loss occur during a major news event?
- Was the COT data misinterpreted?
- Was the entry timing poor?

**Building Confidence:**
A transparent track record with historical performance data helps you build the psychological confidence to follow signals, especially during drawdown periods. Knowing the historical win rate helps you stay disciplined.`
      }
    ]
  },
  {
    slug: "position-sizing",
    title: "Position Sizing Calculator Guide",
    subtitle: "How to calculate correct position sizes to protect your capital and maximize returns",
    icon: "Calculator",
    category: "analysis-tools",
    estimatedReadTime: 8,
    sections: [
      {
        heading: "Why Position Sizing is Critical",
        content: `**Position sizing is the most important risk management skill in trading.** It determines how much capital you risk on each trade and directly controls your account growth and drawdown.

Most traders fail not because they have bad signals, but because they **over-leverage** and cannot survive normal drawdown periods.

**The Golden Rule:** Never risk more than 1-2% of your account on a single trade.

| Account Size | 1% Risk | 2% Risk |
|-------------|---------|---------||
| $1,000 | $10 | $20 |
| $5,000 | $50 | $100 |
| $10,000 | $100 | $200 |
| $50,000 | $500 | $1,000 |
| $100,000 | $1,000 | $2,000 |`
      },
      {
        heading: "How to Use the Position Sizing Calculator",
        content: `The Position Sizing Calculator requires four inputs:

1. **Account Balance** — Your current trading account balance
2. **Risk Percentage** — How much of your account to risk (recommended: 1-2%)
3. **Stop Loss (pips)** — Distance from entry to stop loss in pips
4. **Currency Pair** — The pair you are trading

**The calculator outputs:**
- **Risk Amount ($)** — Dollar amount you are risking
- **Lot Size** — Exact position size to enter
- **Pip Value** — Dollar value per pip for that pair

**Example Calculation:**
- Account: $10,000
- Risk: 1% = $100
- Stop Loss: 50 pips
- Pair: EURUSD (pip value: $10 per standard lot)
- Lot Size = $100 / (50 pips × $10) = **0.20 lots**`
      },
      {
        heading: "Understanding Pip Values",
        content: `**Pip values vary by currency pair** because they depend on the quote currency:

| Pair Type | Pip Value (Standard Lot) | Example |
|-----------|--------------------------|----------|
| USD quote (EURUSD, GBPUSD) | $10.00 | EURUSD |
| JPY quote (USDJPY, EURJPY) | ~$9.00 | USDJPY |
| USD base (USDCAD, USDCHF) | Varies | USDCAD |
| Cross pairs | Varies | EURGBP |

**Mini lots (0.1) = 1/10 of standard lot**
**Micro lots (0.01) = 1/100 of standard lot**

For small accounts, always use micro lots (0.01) to keep risk manageable.`
      },
      {
        heading: "Advanced Position Sizing Concepts",
        content: `**Scaling into Positions:**
Instead of entering full size at once, consider splitting your position:
- Enter 50% at the initial setup
- Add the remaining 50% when price confirms direction
- This reduces average entry risk

**Adjusting for Volatility:**
During high-volatility periods (major news, risk events), reduce position size by 50% to account for wider spreads and unpredictable price action.

**Portfolio Risk:**
If you have multiple open trades, calculate your total portfolio risk:
- 3 trades × 1% risk each = 3% total portfolio risk
- Keep total portfolio risk below 5-6% at any time

**The Kelly Criterion (Advanced):**
For traders with a verified track record, the Kelly formula optimizes position sizing:
- Kelly % = Win Rate - (Loss Rate / Reward:Risk Ratio)
- Example: 60% win rate, 1:2 R:R = 60% - (40%/2) = 40%
- Use half-Kelly (20%) for conservative sizing`
      }
    ]
  },
  {
    slug: "pair-directional-matrix",
    title: "Pair Directional Matrix Deep Dive",
    subtitle: "Advanced interpretation of the 26-pair directional matrix for identifying the strongest setups",
    icon: "Layers",
    category: "advanced",
    estimatedReadTime: 10,
    sections: [
      {
        heading: "What is the Pair Directional Matrix?",
        content: `The **Pair Directional Matrix** is a visual summary of the directional bias for all 26 major currency pairs, derived from the weekly COT Leveraged Funds Report. It shows at a glance:

- Which pairs have a **BULLISH** bias (green)
- Which pairs have a **BEARISH** bias (red)
- Which pairs are **NEUTRAL** (grey)
- The **strength score** behind each bias

The matrix is generated every Saturday after the new COT data is processed, giving you a complete picture of institutional positioning across the entire FX market.`
      },
      {
        heading: "How the Matrix is Calculated",
        content: `Each pair's directional bias is derived from the **COT Leveraged Funds** data for both currencies in the pair:

**Step 1: Individual Currency Scores**
Each of the 8 major currencies (USD, EUR, GBP, JPY, AUD, CAD, NZD, CHF) receives a positioning score based on:
- Net position (longs minus shorts)
- Change in net position from previous week
- Position as % of open interest
- Extreme positioning flags (>80th or <20th percentile historically)

**Step 2: Pair Score Calculation**
For each pair (e.g., EURUSD):
- Base currency score (EUR) minus Quote currency score (USD)
- Positive score = Bullish EUR, Bearish USD = BULLISH EURUSD
- Negative score = Bearish EUR, Bullish USD = BEARISH EURUSD

**Step 3: Strength Classification**
| Score Range | Classification |
|-------------|----------------|
| > +3 | Strong Bullish |
| +1 to +3 | Moderate Bullish |
| -1 to +1 | Neutral |
| -3 to -1 | Moderate Bearish |
| < -3 | Strong Bearish |`
      },
      {
        heading: "Reading the Matrix for Trade Selection",
        content: `**Finding the Strongest Setups:**

1. **Look for convergence** — Pairs where both the COT score AND the Pair Report Card agree
2. **Prioritize extreme readings** — Strong Bullish or Strong Bearish pairs have the most institutional conviction
3. **Avoid neutral pairs** — No clear institutional edge means higher risk

**The Best Trade Setups Come From:**
- Strong directional bias in the matrix
- Confirmed by the Pair Report Card (Tier 1 setup)
- Supported by central bank policy divergence
- Aligned with seasonal patterns
- Confirmed by economic calendar (upcoming data likely to support the bias)

**Example Matrix Reading:**
- EURUSD: Strong Bullish (+4.2)
- GBPUSD: Moderate Bullish (+2.1)
- USDJPY: Strong Bearish (-3.8) [= USD weak, JPY strong]

This tells you: **USD is weak across the board**. The best trade is EURUSD long (strongest signal) or USDJPY short.`
      },
      {
        heading: "Common Matrix Interpretation Mistakes",
        content: `**Mistake 1: Trading Every Signal**
Not every pair in the matrix deserves a trade. Only trade pairs where:
- The signal is strong (not neutral)
- You have a clear entry level
- The risk-reward ratio is at least 1:2

**Mistake 2: Ignoring Reversals**
When a pair flips from Bullish to Bearish (or vice versa) in the matrix, this is a **major signal**. Institutional traders are changing sides — this often precedes large moves.

**Mistake 3: Holding Against the Matrix**
If you are long a pair and the matrix flips to Bearish, consider closing or reducing your position. The institutional flow has changed.

**Mistake 4: Not Checking the Pair Report Card**
The matrix gives direction but not timing. Always check the Pair Report Card for the specific pair to understand the weekly vs monthly timeframe analysis before entering.`
      },
      {
        heading: "Matrix vs Pair Report Cards: How They Work Together",
        content: `The **Pair Directional Matrix** and **Pair Report Cards** serve different purposes:

| Feature | Directional Matrix | Pair Report Card |
|---------|-------------------|------------------|
| Purpose | Quick overview of all 26 pairs | Deep dive on one pair |
| Timeframe | Weekly bias | Weekly + Monthly |
| Data Source | COT positioning only | COT + Fundamentals + Seasonal |
| Best For | Screening which pairs to trade | Deciding when and how to trade |

**Recommended Workflow:**
1. Open the Dashboard → check the Directional Matrix
2. Identify 2-3 pairs with strong directional bias
3. Open the Pair Report Card for each of those pairs
4. Select the pair with the highest scorecard total and best risk-reward setup
5. Enter the trade using the Position Sizing Calculator`
      }
    ]
  },
  {
    slug: "admin-guide",
    title: "Admin Guide",
    subtitle: "Complete guide for platform administrators: user management, report generation, and system maintenance",
    icon: "Shield",
    category: "advanced",
    estimatedReadTime: 9,
    sections: [
      {
        heading: "Admin Overview",
        content: `The COT Analyzer platform has a **role-based access control system** with two roles:

| Role | Access Level | Description |
|------|-------------|-------------|
| **Admin** | Full access | Can manage users, generate reports, access all features |
| **User** | Standard access | Can view all reports and analysis tools |

The platform owner (Katlehoseatlholo4@gmail.com) is automatically assigned admin status. Additional admins can be promoted through the database.

**Admin-only features:**
- User Management (approve/reject new registrations)
- Manual report generation (COT, CB, Pair Reports)
- Signal management (add/update signal outcomes)
- System notifications`
      },
      {
        heading: "User Management",
        content: `**Accessing User Management:**
Navigate to **Admin → User Management** in the sidebar.

**User Registration Flow:**
1. New user registers via Manus OAuth
2. User is placed in **Pending** status
3. Admin receives an email notification
4. Admin reviews the user and approves or rejects
5. Approved users gain full platform access
6. Rejected users see a rejection message

**Managing Users:**
- **Approve** — Grants full platform access
- **Reject** — Blocks access with a rejection message
- Users can be re-approved if previously rejected

**Important:** The platform owner is always auto-approved and cannot be rejected. All other users require manual admin approval before accessing any platform features.`
      },
      {
        heading: "Report Generation",
        content: `**Automated Schedule:**
| Report | Schedule | Notes |
|--------|----------|-------|
| COT Leveraged Funds | Saturday 6:00 AM UTC | After CFTC data release |
| Pair Report Cards (all 26) | Saturday 7:00 AM UTC | After COT report |
| CB Institutional Report | 8x per year | After central bank meeting cycles |

**Manual Generation:**
Admins can manually trigger reports from the respective pages:

1. **COT Report** — Click "Generate New Report" on the COT Report page
2. **CB Report** — Click "Generate CB Report" on the CB Institutional Report page
3. **Pair Reports** — Click "Generate All" or generate individual pairs on the Pair Reports page

**Report Status:**
- **Generating** — LLM is processing the analysis (takes 30-120 seconds)
- **Complete** — Report is ready to view
- **Error** — Generation failed (check server logs)

**Archive:** All reports are automatically archived. Users can access historical reports through the Archive pages.`
      },
      {
        heading: "Signal Management",
        content: `**Adding Signals:**
From the Signal History page, admins can add new signals with:
- Pair, direction (LONG/SHORT), tier (1/2/3)
- Entry price, stop loss, take profit
- Probability estimate
- Reasoning (analysis behind the signal)

**Updating Signal Outcomes:**
When a signal closes, update the outcome:
1. Click the signal in the pending list
2. Select the outcome (Win/Loss/Breakeven)
3. Enter the actual close price and pips gained/lost
4. The statistics automatically update

**Best Practices:**
- Update signal outcomes within 24 hours of closing
- Always record the actual close price for accurate statistics
- Add reasoning notes for educational value`
      },
      {
        heading: "System Maintenance",
        content: `**Data Refresh:**
Most data sources refresh automatically:
- Economic Calendar: Every 30 minutes (ForexFactory)
- Market Sentiment: On-demand refresh
- Correlation Heatmap: Every 6 hours (Yahoo Finance)
- Central Bank Rates: On-demand refresh

**Troubleshooting Common Issues:**

**Report generation fails:**
- Check if the LLM API is responding
- Verify CFTC data is available (sometimes delayed on holidays)
- Try manual generation after 1 hour

**Economic Calendar shows no data:**
- ForexFactory may be temporarily unavailable
- Click "Refresh Now" to retry the fetch
- Data will auto-refresh within 30 minutes

**Correlation Heatmap shows zeros:**
- Yahoo Finance data may be temporarily unavailable
- The heatmap caches for 6 hours; wait and refresh
- This is a known limitation of free data sources

**New user not receiving approval email:**
- Check the notification service status
- Manually approve the user from the User Management page
- The user will gain access immediately upon approval`
      }
    ]
  },
  {
    slug: "trading-journal-guide",
    title: "Trading Journal Guide",
    subtitle: "How to use the Trading Journal to track your trades, analyze performance, and import from MT4/MT5",
    icon: "BookOpen",
    category: "analysis-tools",
    estimatedReadTime: 8,
    sections: [
      {
        heading: "What is the Trading Journal?",
        content: `The **Trading Journal** is a comprehensive trade tracking system built into the COT Analyzer platform. It allows you to:

- **Record every trade** you take with full details (entry, exit, lot size, P&L)
- **Import trade history** directly from MT4 or MT5 using the CSV export
- **View a calendar** showing your daily P&L at a glance
- **Analyze performance** by pair, month, and strategy
- **Track account growth** over time

The journal is personal to each user — your trades are private and only visible to you.`
      },
      {
        heading: "Setting Up Your Trading Account",
        content: `**Creating an Account:**
1. Navigate to **Trading Journal** in the sidebar
2. Click **Add Account**
3. Enter your account details:
   - **Name** — A label for this account (e.g., "MT4 Live Account")
   - **Broker** — Your broker name (e.g., XM, FXCM, IC Markets)
   - **Account Number** — Your MT4/MT5 account number
   - **Platform** — MT4, MT5, cTrader, TradingView, or Manual
   - **Currency** — Account currency (USD, EUR, GBP, ZAR, etc.)
   - **Starting Balance** — Your initial deposit

You can create multiple accounts to track different trading accounts separately.`
      },
      {
        heading: "Importing from MT4/MT5",
        content: `**How to Export Trade History from MT4:**
1. Open MetaTrader 4
2. Click on the **Account History** tab at the bottom
3. Right-click on the history → **Save as Report (Detailed)**
4. Open the saved HTML file in a browser
5. Select all the table content (Ctrl+A), copy it
6. Paste into a text editor (Notepad)
7. Save as a .txt file

**How to Import into the Journal:**
1. Click **Import MT4/MT5** button
2. Select your platform (MT4 or MT5)
3. Upload your .txt or .csv file
4. The system will parse and import all valid trades
5. Balance and deposit entries are automatically skipped

**What Gets Imported:**
- Trade ticket number
- Open/close times
- Symbol (currency pair)
- Direction (Buy/Sell)
- Lot size
- Entry and exit prices
- Stop loss and take profit
- Commission, swap, and profit/loss`
      },
      {
        heading: "Using the Calendar View",
        content: `The **Calendar View** shows your trading performance at a glance:

- **Green cells** = Profitable trading days
- **Red cells** = Losing trading days
- **Dollar amount** = Net P&L for that day
- **Trade count** = Number of trades taken that day

**How to Use the Calendar:**
1. Navigate between months using the arrow buttons
2. Identify patterns in your trading:
   - Are you consistently losing on certain days of the week?
   - Do you over-trade on specific days?
   - Are your best days clustered around certain market conditions?

**Pattern Recognition:**
- If you see consistent losses on Mondays, consider avoiding Monday trading
- If your best days are after major news events, focus on news-driven setups
- If you have many small wins but occasional large losses, review your stop loss discipline`
      },
      {
        heading: "Analyzing Your Performance",
        content: `**Key Metrics to Monitor:**

| Metric | Target | What It Means |
|--------|--------|---------------|
| Win Rate | > 50% | More wins than losses |
| Profit Factor | > 1.5 | Wins outweigh losses |
| Avg Win / Avg Loss | > 1.5 | Each win is larger than each loss |
| Total P&L | Positive | System is profitable overall |

**Using the Analytics Tab:**
- **Monthly P&L Chart** — Bar chart showing profit/loss by month
- **Performance by Pair** — Which pairs are most profitable for you
- **Win rate by pair** — Identify your strongest and weakest pairs

**Improving Based on Journal Data:**
1. Focus on pairs where your win rate is highest
2. Reduce or eliminate trading pairs where you consistently lose
3. Compare your journal entries with the COT Analyzer signals — are you following the platform's recommendations?
4. Review notes on losing trades to identify recurring mistakes`
      }
    ]
  }
];
export const ACADEMY_CATEGORIES = [
  { id: "getting-started", label: "Getting Started", description: "Learn the basics of the platform" },
  { id: "reports", label: "Reports", description: "Understanding the analysis reports" },
  { id: "analysis-tools", label: "Analysis Tools", description: "Using the trading analysis tools" },
  { id: "advanced", label: "Advanced Topics", description: "Deep dives into methodology and strategy" },
] as const;
