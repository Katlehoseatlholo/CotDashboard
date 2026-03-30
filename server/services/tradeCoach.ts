/**
 * Trade Coach — LLM-powered discipline analysis for the Trading Journal.
 * Analyses a user's trade history and produces:
 *  1. An overall discipline score (0–100)
 *  2. Identified behavioural patterns (positive & negative)
 *  3. A personalised account-growth plan with weekly targets
 *  4. Specific rule violations detected
 *  5. Motivational coaching summary
 */
import { invokeLLM } from "../_core/llm";

export interface TradeCoachInput {
  trades: Array<{
    pair: string;
    direction: string;
    lotSize: string;
    entryPrice: string;
    exitPrice?: string | null;
    stopLoss?: string | null;
    takeProfit?: string | null;
    profitLoss?: number | null; // in cents
    pips?: string | null;
    riskPercent?: string | null;
    riskRewardRatio?: string | null;
    status: string;
    strategy?: string | null;
    setup?: string | null;
    notes?: string | null;
    openTime: Date;
    closeTime?: Date | null;
  }>;
  accountBalance: number; // in cents
  accountCurrency: string;
}

export interface DisciplinePattern {
  type: "positive" | "negative" | "warning";
  title: string;
  description: string;
  frequency?: string;
  impact: "high" | "medium" | "low";
}

export interface GrowthMilestone {
  week: number;
  target: string;
  metric: string;
  action: string;
}

export interface TradeCoachReport {
  disciplineScore: number; // 0–100
  scoreLabel: string; // e.g. "Developing", "Consistent", "Elite"
  scoreSummary: string;
  patterns: DisciplinePattern[];
  ruleViolations: string[];
  growthPlan: {
    currentPhase: string;
    phaseDescription: string;
    milestones: GrowthMilestone[];
    keyFocusAreas: string[];
  };
  coachingSummary: string;
  topStrengths: string[];
  topWeaknesses: string[];
  nextActionItems: string[];
}

export async function analyzeTradeDisipline(input: TradeCoachInput): Promise<TradeCoachReport> {
  const { trades, accountBalance, accountCurrency } = input;

  if (trades.length === 0) {
    return {
      disciplineScore: 0,
      scoreLabel: "No Data",
      scoreSummary: "No trades have been recorded yet. Start logging trades to receive your discipline analysis.",
      patterns: [],
      ruleViolations: [],
      growthPlan: {
        currentPhase: "Getting Started",
        phaseDescription: "Begin by logging your first 10 trades with full documentation.",
        milestones: [
          { week: 1, target: "Log 5 trades", metric: "Trade count", action: "Use the Add Trade form or import from MT4/MT5" },
          { week: 2, target: "Add notes to every trade", metric: "Documentation rate", action: "Fill in the 'Why I Took This Trade' field for each entry" },
          { week: 4, target: "Define your trading rules", metric: "Rule compliance", action: "Write down your entry, exit, and risk management rules" },
        ],
        keyFocusAreas: ["Trade documentation", "Risk management setup", "Strategy definition"],
      },
      coachingSummary: "Welcome to your AI Trading Coach. Log your first trades to unlock personalised discipline analysis and a growth plan tailored to your trading style.",
      topStrengths: [],
      topWeaknesses: ["No trade history available"],
      nextActionItems: ["Log your first trade", "Set up your risk management rules", "Define your trading strategy"],
    };
  }

  // Prepare a concise summary for the LLM
  const closedTrades = trades.filter(t => t.status === "closed");
  const openTrades = trades.filter(t => t.status === "open");
  const wins = closedTrades.filter(t => (t.profitLoss || 0) > 0);
  const losses = closedTrades.filter(t => (t.profitLoss || 0) < 0);
  const winRate = closedTrades.length > 0 ? Math.round((wins.length / closedTrades.length) * 100) : 0;
  const totalPL = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0) / 100;
  const tradesWithSL = trades.filter(t => t.stopLoss && t.stopLoss !== "").length;
  const tradesWithTP = trades.filter(t => t.takeProfit && t.takeProfit !== "").length;
  const tradesWithNotes = trades.filter(t => t.notes && t.notes.trim().length > 0).length;
  const tradesWithStrategy = trades.filter(t => t.strategy && t.strategy.trim().length > 0).length;
  const tradesWithRisk = trades.filter(t => t.riskPercent && t.riskPercent.trim().length > 0).length;
  const avgRR = trades.filter(t => t.riskRewardRatio).map(t => parseFloat(t.riskRewardRatio || "0")).filter(v => !isNaN(v) && v > 0);
  const avgRRValue = avgRR.length > 0 ? (avgRR.reduce((a, b) => a + b, 0) / avgRR.length).toFixed(2) : "N/A";

  // Pair distribution
  const pairCounts: Record<string, number> = {};
  trades.forEach(t => { pairCounts[t.pair] = (pairCounts[t.pair] || 0) + 1; });
  const topPairs = Object.entries(pairCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p, c]) => `${p}(${c})`).join(", ");

  // Strategy distribution
  const strategyCounts: Record<string, number> = {};
  trades.forEach(t => { if (t.strategy) strategyCounts[t.strategy] = (strategyCounts[t.strategy] || 0) + 1; });
  const topStrategies = Object.entries(strategyCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, c]) => `${s}(${c})`).join(", ");

  // Recent trade notes sample
  const recentNotes = trades
    .filter(t => t.notes && t.notes.trim().length > 0)
    .slice(-5)
    .map(t => `[${t.pair} ${t.direction}]: ${t.notes}`)
    .join("\n");

  const prompt = `You are an elite professional trading coach specialising in forex trader psychology, risk management, and account growth. Analyse the following trading journal data and provide a comprehensive discipline assessment.

## TRADER STATISTICS
- Total Trades: ${trades.length} (${closedTrades.length} closed, ${openTrades.length} open)
- Win Rate: ${winRate}% (${wins.length} wins, ${losses.length} losses)
- Net P&L: $${totalPL.toFixed(2)} ${accountCurrency}
- Account Balance: $${(accountBalance / 100).toFixed(2)} ${accountCurrency}
- Avg Risk:Reward Ratio: ${avgRRValue}
- Trades with Stop Loss set: ${tradesWithSL}/${trades.length} (${Math.round(tradesWithSL/trades.length*100)}%)
- Trades with Take Profit set: ${tradesWithTP}/${trades.length} (${Math.round(tradesWithTP/trades.length*100)}%)
- Trades with notes/reasoning: ${tradesWithNotes}/${trades.length} (${Math.round(tradesWithNotes/trades.length*100)}%)
- Trades with strategy tagged: ${tradesWithStrategy}/${trades.length} (${Math.round(tradesWithStrategy/trades.length*100)}%)
- Trades with risk % documented: ${tradesWithRisk}/${trades.length} (${Math.round(tradesWithRisk/trades.length*100)}%)
- Most traded pairs: ${topPairs || "N/A"}
- Strategies used: ${topStrategies || "N/A"}

## RECENT TRADE NOTES
${recentNotes || "No notes recorded yet."}

## INDIVIDUAL TRADE DETAILS (last 20)
${trades.slice(-20).map(t => {
  const pl = t.profitLoss != null ? `$${(t.profitLoss/100).toFixed(2)}` : "open";
  return `${t.pair} ${t.direction} | Entry:${t.entryPrice} Exit:${t.exitPrice||"open"} SL:${t.stopLoss||"none"} TP:${t.takeProfit||"none"} RR:${t.riskRewardRatio||"N/A"} Risk:${t.riskPercent||"N/A"}% P&L:${pl} | Strategy:${t.strategy||"none"} | Notes:${t.notes||"none"}`;
}).join("\n")}

## YOUR TASK
Provide a thorough, honest, and constructive discipline analysis. Be specific — reference actual numbers from the data. Be encouraging but truthful about weaknesses.

Respond with a JSON object matching this exact schema:
{
  "disciplineScore": <integer 0-100>,
  "scoreLabel": <"Beginner"|"Developing"|"Consistent"|"Advanced"|"Elite">,
  "scoreSummary": <2-3 sentence summary of the score>,
  "patterns": [
    {
      "type": <"positive"|"negative"|"warning">,
      "title": <short title>,
      "description": <specific description referencing the data>,
      "frequency": <optional: e.g. "Occurs in 60% of trades">,
      "impact": <"high"|"medium"|"low">
    }
  ],
  "ruleViolations": [<list of specific rule violations detected, e.g. "Trading without stop loss on 40% of trades">],
  "growthPlan": {
    "currentPhase": <phase name>,
    "phaseDescription": <what this phase means>,
    "milestones": [
      {
        "week": <1-12>,
        "target": <specific measurable target>,
        "metric": <what to measure>,
        "action": <specific action to take>
      }
    ],
    "keyFocusAreas": [<3-5 focus areas>]
  },
  "coachingSummary": <200-300 word personalised coaching message>,
  "topStrengths": [<3-5 specific strengths>],
  "topWeaknesses": [<3-5 specific weaknesses>],
  "nextActionItems": [<5 specific, actionable next steps>]
}`;

  try {
    const result = await invokeLLM({
      messages: [{ role: "user", content: prompt }],
      responseFormat: { type: "json_object" },
    });

    const content = result.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty LLM response");

    const parsed = JSON.parse(typeof content === "string" ? content : JSON.stringify(content));
    return parsed as TradeCoachReport;
  } catch (err) {
    console.error("Trade coach LLM error:", err);
    // Return a fallback report
    return {
      disciplineScore: Math.min(100, Math.max(0, winRate)),
      scoreLabel: winRate >= 60 ? "Consistent" : winRate >= 45 ? "Developing" : "Beginner",
      scoreSummary: `Based on ${trades.length} trades with a ${winRate}% win rate and $${totalPL.toFixed(2)} net P&L.`,
      patterns: [
        {
          type: tradesWithSL / trades.length >= 0.8 ? "positive" : "negative",
          title: "Stop Loss Usage",
          description: `${Math.round(tradesWithSL/trades.length*100)}% of trades have a stop loss set.`,
          impact: "high",
        },
        {
          type: tradesWithNotes / trades.length >= 0.5 ? "positive" : "warning",
          title: "Trade Documentation",
          description: `${Math.round(tradesWithNotes/trades.length*100)}% of trades have notes/reasoning documented.`,
          impact: "medium",
        },
      ],
      ruleViolations: tradesWithSL < trades.length ? [`${trades.length - tradesWithSL} trades placed without a stop loss`] : [],
      growthPlan: {
        currentPhase: "Foundation Building",
        phaseDescription: "Focus on consistency in risk management and trade documentation.",
        milestones: [
          { week: 1, target: "100% stop loss usage", metric: "SL compliance rate", action: "Never enter a trade without a defined stop loss" },
          { week: 2, target: "Document every trade reason", metric: "Notes completion rate", action: "Fill in the 'Why I Took This Trade' field" },
          { week: 4, target: "Achieve 1:2 average R:R", metric: "Average risk:reward ratio", action: "Only take trades where TP is at least 2x the SL distance" },
        ],
        keyFocusAreas: ["Stop loss discipline", "Trade documentation", "Risk:reward consistency"],
      },
      coachingSummary: `You have ${trades.length} trades recorded. Focus on the fundamentals: always use a stop loss, document your reasoning for every trade, and maintain consistent position sizing. These three habits alone will transform your trading performance over time.`,
      topStrengths: winRate >= 50 ? ["Positive win rate"] : ["Actively tracking trades"],
      topWeaknesses: tradesWithSL < trades.length ? ["Inconsistent stop loss usage"] : ["Needs more trade history for full analysis"],
      nextActionItems: [
        "Set a stop loss on every single trade — no exceptions",
        "Write at least one sentence of reasoning for every trade entry",
        "Review your last 10 trades and identify the common setup pattern",
        "Define your maximum risk per trade as a percentage of account",
        "Track your trades for 30 days before evaluating strategy performance",
      ],
    };
  }
}
