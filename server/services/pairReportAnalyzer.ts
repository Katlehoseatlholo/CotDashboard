import { invokeLLM } from "../_core/llm";

/**
 * All 26 currency pairs organized by category
 */
export const ALL_PAIRS = [
  // USD Majors
  "EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDCAD", "USDCHF", "USDJPY",
  // EUR Crosses
  "EURGBP", "EURAUD", "EURCAD", "EURCHF", "EURJPY", "EURNZD",
  // GBP Crosses
  "GBPJPY", "GBPCAD", "GBPAUD", "GBPCHF", "GBPNZD",
  // AUD Crosses
  "AUDJPY", "AUDCAD", "AUDCHF", "AUDNZD",
  // CAD Crosses
  "CADJPY", "CADCHF",
  // NZD Crosses
  "NZDJPY", "NZDCHF",
];

const CURRENCY_COUNTRY_MAP: Record<string, string> = {
  EUR: "Eurozone",
  USD: "United States",
  GBP: "United Kingdom",
  JPY: "Japan",
  AUD: "Australia",
  CAD: "Canada",
  CHF: "Switzerland",
  NZD: "New Zealand",
};

function splitPair(pair: string): { base: string; quote: string } {
  return { base: pair.slice(0, 3), quote: pair.slice(3, 6) };
}

export interface PairReportResult {
  weeklyFundamentals: {
    intro: string;
    table: Array<{
      metric: string;
      baseValue: string;
      quoteValue: string;
      edge: string;
    }>;
  };
  weeklyScorecard: {
    intro: string;
    factors: Array<{
      factor: string;
      score: number;
      rationale: string;
    }>;
    totalScore: number;
    totalInterpretation: string;
  };
  weeklySeasonal: {
    analysis: string;
  };
  weeklyConclusion: {
    text: string;
  };
  monthlyFundamentals: {
    intro: string;
    table: Array<{
      metric: string;
      baseValue: string;
      quoteValue: string;
      edge: string;
    }>;
  };
  monthlyScorecard: {
    intro: string;
    factors: Array<{
      factor: string;
      score: number;
      rationale: string;
    }>;
    totalScore: number;
    totalInterpretation: string;
  };
  monthlySeasonal: {
    analysis: string;
  };
  monthlyConclusion: {
    text: string;
  };
}

export async function generatePairReportCard(pair: string): Promise<PairReportResult> {
  const { base, quote } = splitPair(pair);
  const baseCountry = CURRENCY_COUNTRY_MAP[base] || base;
  const quoteCountry = CURRENCY_COUNTRY_MAP[quote] || quote;

  const now = new Date();
  const currentDate = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const currentMonth = now.toLocaleDateString("en-US", { month: "long" });
  const currentYear = now.getFullYear();

  const prompt = `You are an institutional FX analyst writing a comprehensive Pair Report Card for ${pair} (${base}/${quote}).
Current date: ${currentDate}

Generate a COMPLETE report card with BOTH weekly and monthly analysis. Follow this EXACT structure:

=== WEEKLY ANALYSIS ===

1. WEEKLY FUNDAMENTALS COMPARISON
Write an intro paragraph (3-5 sentences) comparing ${baseCountry} (${base}) and ${quoteCountry} (${quote}) fundamentals based on the latest data. Mention which economy has the edge and why.

Then provide a comparison table with these EXACT metrics:
- GDP (include Quarterly and Annual figures with dates, e.g. "Quarterly: +0.3% (Q3 2025)")
- Inflation (CPI) (include latest figure with date)
- Wages (include growth figure with date)
- Productivity (include growth figure with date)
- Business Cycle (include PMIs: Manufacturing, Services, Composite with dates; Unemployment rate)

For each metric, state which currency has the "Edge" (${baseCountry}, ${quoteCountry}, or Neutral).

2. WEEKLY CURRENCY STRENGTH METER SCORECARD
Write an intro paragraph explaining the scoring system: +1 if favors ${base} strength (bullish ${pair}), -1 if favors ${quote} strength (bearish ${pair}), 0 if neutral. Include specific data points for yields, VIX, DXY, flows, etc.

Score these EXACT 7 factors:
- Yield Differentials
- Economic Surprises (CPI, NFP, GDP, PMIs)
- Risk Sentiment
- Flows (bond, equity, FX)
- Relative Inflation Trajectories
- Rate-cut vs Rate-hike Expectations
- Intermarket Correlations (gold, oil, DXY, equities, VIX)

Each factor gets a score of +1, -1, or 0 with a specific rationale.
Calculate the total score and provide interpretation.

3. WEEKLY SEASONAL TENDENCY
Analyze historical data (1999-${currentYear}) for ${pair} in the current week/period. Include:
- Average weekly returns
- Positive close percentage
- How current fundamentals align with or override seasonal patterns
- Specific conditions to watch

4. WEEKLY CONCLUSION
Write a comprehensive conclusion (4-6 sentences) with:
- Which currency is stronger this week and why
- Specific price targets/ranges
- Trading recommendation with entry conditions
- Key invalidation levels

=== MONTHLY ANALYSIS ===

5. MONTHLY FUNDAMENTALS COMPARISON
Same structure as weekly but add monthly projections (e.g., "Proj. ${currentMonth}: +1.3% full-year avg.") for each metric. Include central bank projections where relevant.

6. MONTHLY CURRENCY STRENGTH METER SCORECARD
Same 7 factors but with monthly context. Include upcoming events that could shift the balance (central bank meetings, data releases, etc.).

7. MONTHLY SEASONAL TENDENCY
Monthly historical data analysis. Include:
- Average monthly returns
- Positive return percentage across years
- How current macro environment aligns with seasonal patterns

8. MONTHLY CONCLUSION
Monthly outlook (4-6 sentences) with:
- Broader directional view
- Monthly price range targets
- Position recommendation with specific conditions
- Key risk factors

IMPORTANT: Use REAL, CURRENT macroeconomic data. Be specific with numbers, dates, and data sources. Do NOT use placeholder data.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an elite institutional FX strategist who writes pair report cards used by hedge funds and prop trading desks. Your analysis must be precise, data-driven, and actionable. Always use specific economic data points with dates. Your conclusions must include specific price levels and trading conditions. Write in a professional, authoritative tone. Every score must have a clear, data-backed rationale.`
      },
      {
        role: "user",
        content: prompt
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "pair_report_card",
        strict: true,
        schema: {
          type: "object",
          properties: {
            weeklyFundamentals: {
              type: "object",
              properties: {
                intro: { type: "string", description: "3-5 sentence intro paragraph comparing both economies" },
                table: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      metric: { type: "string", description: "e.g. GDP, Inflation (CPI), Wages, Productivity, Business Cycle" },
                      baseValue: { type: "string", description: "Base currency country data with dates" },
                      quoteValue: { type: "string", description: "Quote currency country data with dates" },
                      edge: { type: "string", description: "Which country has the edge or Neutral" }
                    },
                    required: ["metric", "baseValue", "quoteValue", "edge"],
                    additionalProperties: false
                  }
                }
              },
              required: ["intro", "table"],
              additionalProperties: false
            },
            weeklyScorecard: {
              type: "object",
              properties: {
                intro: { type: "string", description: "Paragraph explaining scoring methodology with specific data points" },
                factors: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      factor: { type: "string", description: "Factor name" },
                      score: { type: "integer", description: "+1, -1, or 0" },
                      rationale: { type: "string", description: "Specific data-backed rationale" }
                    },
                    required: ["factor", "score", "rationale"],
                    additionalProperties: false
                  }
                },
                totalScore: { type: "integer", description: "Sum of all factor scores" },
                totalInterpretation: { type: "string", description: "e.g. +3 (favors EUR stronger)" }
              },
              required: ["intro", "factors", "totalScore", "totalInterpretation"],
              additionalProperties: false
            },
            weeklySeasonal: {
              type: "object",
              properties: {
                analysis: { type: "string", description: "Full seasonal tendency paragraph with historical data" }
              },
              required: ["analysis"],
              additionalProperties: false
            },
            weeklyConclusion: {
              type: "object",
              properties: {
                text: { type: "string", description: "Comprehensive conclusion with price targets and trading recommendation" }
              },
              required: ["text"],
              additionalProperties: false
            },
            monthlyFundamentals: {
              type: "object",
              properties: {
                intro: { type: "string", description: "Monthly intro with projections context" },
                table: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      metric: { type: "string" },
                      baseValue: { type: "string", description: "Include monthly projections" },
                      quoteValue: { type: "string", description: "Include monthly projections" },
                      edge: { type: "string" }
                    },
                    required: ["metric", "baseValue", "quoteValue", "edge"],
                    additionalProperties: false
                  }
                }
              },
              required: ["intro", "table"],
              additionalProperties: false
            },
            monthlyScorecard: {
              type: "object",
              properties: {
                intro: { type: "string", description: "Monthly scoring context with upcoming events" },
                factors: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      factor: { type: "string" },
                      score: { type: "integer" },
                      rationale: { type: "string" }
                    },
                    required: ["factor", "score", "rationale"],
                    additionalProperties: false
                  }
                },
                totalScore: { type: "integer" },
                totalInterpretation: { type: "string" }
              },
              required: ["intro", "factors", "totalScore", "totalInterpretation"],
              additionalProperties: false
            },
            monthlySeasonal: {
              type: "object",
              properties: {
                analysis: { type: "string", description: "Monthly seasonal tendency with historical returns" }
              },
              required: ["analysis"],
              additionalProperties: false
            },
            monthlyConclusion: {
              type: "object",
              properties: {
                text: { type: "string", description: "Monthly outlook with range targets and position recommendation" }
              },
              required: ["text"],
              additionalProperties: false
            }
          },
          required: [
            "weeklyFundamentals", "weeklyScorecard", "weeklySeasonal", "weeklyConclusion",
            "monthlyFundamentals", "monthlyScorecard", "monthlySeasonal", "monthlyConclusion"
          ],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error(`No LLM response for ${pair} report card`);
  return JSON.parse(content as string);
}
