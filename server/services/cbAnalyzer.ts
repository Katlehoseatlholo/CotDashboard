import { invokeLLM } from "../_core/llm";

export async function generateCBInstitutionalReport(month: string, year: string) {
  const prompt = `You are an institutional FX analyst writing a Central Banks Institutional Report for ${month} ${year}.

Analyze the 8 major central banks that met this cycle: Federal Reserve (USD), European Central Bank (EUR), Bank of England (GBP), Swiss National Bank (CHF), Bank of Japan (JPY), Bank of Canada (CAD), Reserve Bank of Australia (AUD), and one additional (Norges Bank or RBNZ if relevant).

For each central bank, provide:
- Before meeting: What markets expected
- Decision: What they actually decided (rate held/hiked/cut and the rate level)
- Tone: Bullish/Bearish/Neutral description (use bullish/bearish NOT hawkish/dovish)
- Why: Explanation of the tone
- Forward guidance: What they signaled
- Meaning: Market implications with directional arrows

Also provide:
1. Summary table with columns: bank, decision, tone, surpriseLevel
2. Currency ranking based on meetings (strongest to weakest with reasoning)
3. Biggest divergences (where FX trends come from) - at least 3 divergences with pair implications
4. What tone means for next meetings (most likely to hike, cut, uncertain)
5. Macro theme driving all decisions
6. Final ranking - policy stance spectrum (most bullish to most bearish)
7. Core macro theme split into policy blocs (tightening, paused, bearish/suppressing, transition)
8. Highest-probability trades ranked by policy divergence, macro momentum, historical patterns. Each trade needs: name, direction, whyInstitutionsLikeIt (array), tradeLogic, hedgeFundBehavior
9. Trade setup tiers: Tier 1 (largest capital), Tier 2, Tier 3 (tactical) with pairs
10. Expected time horizon table for each recommended trade
11. What would invalidate each trade category
12. Market positioning analysis (before vs after meetings)
13. Cross-pair probability ranking table (rank, pair, probability label)
14. "If you had to trade only one" recommendation with reasoning
15. Next central bank meetings schedule (date, bank, meetingType) for the next 3 months

Return as JSON matching this exact schema:`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are an elite institutional FX strategist. You write Central Bank analysis reports used by hedge funds and institutional trading desks. Your analysis must be precise, actionable, and reflect how real institutional money flows based on central bank policy divergence. Use bullish/bearish terminology instead of hawkish/dovish. Always provide specific rate levels, specific pair recommendations, and probability assessments. Your tone should be authoritative and professional.`
      },
      {
        role: "user",
        content: prompt
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "cb_institutional_report",
        strict: true,
        schema: {
          type: "object",
          properties: {
            banksAnalyzed: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  number: { type: "integer", description: "Bank number 1-8" },
                  bank: { type: "string", description: "e.g. Federal Reserve" },
                  abbreviation: { type: "string", description: "e.g. FED" },
                  currency: { type: "string", description: "e.g. USD" },
                  beforeMeeting: {
                    type: "array",
                    items: { type: "string" },
                    description: "What markets expected before the meeting"
                  },
                  decision: { type: "string", description: "e.g. Rates held at 5.25%" },
                  tone: { type: "string", description: "e.g. Bullish hold, Bearish surprise, Neutral" },
                  toneExplanation: {
                    type: "array",
                    items: { type: "string" },
                    description: "Why this tone"
                  },
                  forwardGuidance: {
                    type: "array",
                    items: { type: "string" },
                    description: "What they signaled going forward"
                  },
                  meaning: {
                    type: "array",
                    items: { type: "string" },
                    description: "Market implications with directional arrows"
                  }
                },
                required: ["number", "bank", "abbreviation", "currency", "beforeMeeting", "decision", "tone", "toneExplanation", "forwardGuidance", "meaning"],
                additionalProperties: false
              }
            },
            summaryTable: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  bank: { type: "string" },
                  decision: { type: "string" },
                  tone: { type: "string" },
                  surpriseLevel: { type: "string", description: "High, Medium, or Low" }
                },
                required: ["bank", "decision", "tone", "surpriseLevel"],
                additionalProperties: false
              }
            },
            currencyRanking: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  rank: { type: "integer" },
                  currency: { type: "string" },
                  reasoning: { type: "string" }
                },
                required: ["rank", "currency", "reasoning"],
                additionalProperties: false
              },
              description: "Strongest to weakest based on meetings"
            },
            divergences: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string", description: "e.g. RBA vs everyone" },
                  points: { type: "array", items: { type: "string" } },
                  implication: { type: "string", description: "e.g. Bullish AUD/USD, AUD/JPY" }
                },
                required: ["title", "points", "implication"],
                additionalProperties: false
              }
            },
            nextMeetingOutlook: {
              type: "object",
              properties: {
                mostLikelyToHike: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { bank: { type: "string" }, currency: { type: "string" } },
                    required: ["bank", "currency"],
                    additionalProperties: false
                  }
                },
                mostLikelyToCut: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { bank: { type: "string" }, currency: { type: "string" } },
                    required: ["bank", "currency"],
                    additionalProperties: false
                  }
                },
                mostUncertain: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: { bank: { type: "string" }, currency: { type: "string" } },
                    required: ["bank", "currency"],
                    additionalProperties: false
                  }
                },
                note: { type: "string" }
              },
              required: ["mostLikelyToHike", "mostLikelyToCut", "mostUncertain", "note"],
              additionalProperties: false
            },
            macroTheme: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                chain: { type: "array", items: { type: "string" }, description: "e.g. Oil -> inflation -> higher rates -> stronger currencies" }
              },
              required: ["title", "description", "chain"],
              additionalProperties: false
            },
            policyStanceSpectrum: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  rank: { type: "integer" },
                  bank: { type: "string" },
                  currency: { type: "string" }
                },
                required: ["rank", "bank", "currency"],
                additionalProperties: false
              },
              description: "Most bullish to most bearish"
            },
            policyBlocs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string", description: "e.g. Tightening / bullish" },
                  countries: { type: "array", items: { type: "string" } }
                },
                required: ["name", "countries"],
                additionalProperties: false
              }
            },
            highestProbTrades: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  rank: { type: "integer" },
                  name: { type: "string", description: "e.g. Long AUD/USD - highest probability trend trade" },
                  direction: { type: "string", description: "LONG or SHORT" },
                  pair: { type: "string" },
                  whyInstitutionsLikeIt: { type: "array", items: { type: "string" } },
                  tradeLogic: { type: "string" },
                  hedgeFundBehavior: { type: "string" }
                },
                required: ["rank", "name", "direction", "pair", "whyInstitutionsLikeIt", "tradeLogic", "hedgeFundBehavior"],
                additionalProperties: false
              }
            },
            tradeSetupTiers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  tier: { type: "integer" },
                  label: { type: "string", description: "e.g. Tier 1 (largest capital deployment)" },
                  pairs: { type: "array", items: { type: "string" } }
                },
                required: ["tier", "label", "pairs"],
                additionalProperties: false
              }
            },
            timeHorizonTable: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pair: { type: "string" },
                  expectedDuration: { type: "string" }
                },
                required: ["pair", "expectedDuration"],
                additionalProperties: false
              }
            },
            invalidationFactors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: { type: "string", description: "e.g. AUD trades fail if" },
                  factors: { type: "array", items: { type: "string" } }
                },
                required: ["category", "factors"],
                additionalProperties: false
              }
            },
            marketPositioning: {
              type: "object",
              properties: {
                before: { type: "string" },
                after: { type: "string" },
                implication: { type: "string" }
              },
              required: ["before", "after", "implication"],
              additionalProperties: false
            },
            crossPairRanking: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  rank: { type: "integer" },
                  pair: { type: "string" },
                  probability: { type: "string", description: "Very high, High, Medium-high, Medium, Low" }
                },
                required: ["rank", "pair", "probability"],
                additionalProperties: false
              }
            },
            topTrade: {
              type: "object",
              properties: {
                pair: { type: "string" },
                reasoning: { type: "array", items: { type: "string" } },
                conclusion: { type: "string" }
              },
              required: ["pair", "reasoning", "conclusion"],
              additionalProperties: false
            },
            nextMeetingsSchedule: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  date: { type: "string" },
                  bank: { type: "string" },
                  meetingType: { type: "string" }
                },
                required: ["date", "bank", "meetingType"],
                additionalProperties: false
              }
            }
          },
          required: [
            "banksAnalyzed", "summaryTable", "currencyRanking", "divergences",
            "nextMeetingOutlook", "macroTheme", "policyStanceSpectrum", "policyBlocs",
            "highestProbTrades", "tradeSetupTiers", "timeHorizonTable",
            "invalidationFactors", "marketPositioning", "crossPairRanking",
            "topTrade", "nextMeetingsSchedule"
          ],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from LLM");
  return JSON.parse(content as string);
}
