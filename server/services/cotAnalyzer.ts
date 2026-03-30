/**
 * COT Analyzer - Uses LLM to generate institutional flow analysis
 * Produces the full report matching the PDF structure:
 * 1. Currency-by-currency analysis with bias and probability
 * 2. Bitcoin, Metals, Oil, Indices analysis
 * 3. Institutional themes summary
 * 4. Currency strength rankings with scores
 * 5. High probability trade setups (Tier 1 & 2)
 * 6. 26-pair directional probability matrix
 */

import { invokeLLM } from "../_core/llm";
import type { ParsedCotData } from "./cotFetcher";

export interface CurrencyAnalysis {
  symbol: string;
  name: string;
  netChange: number;
  netPositions: number;
  changeLongs: number;
  changeShorts: number;
  openInterest: number;
  oiChange: number;
  interpretation: string;
  directionalBias: string;
  probability: number;
}

export interface InstrumentAnalysis {
  symbol: string;
  name: string;
  netChange: number;
  netPositions: number;
  longs: number;
  shorts: number;
  oiChange: number;
  interpretation: string;
  bias: string;
  probability: number;
}

export interface CurrencyRanking {
  rank: number;
  currency: string;
  institutionalBias: string;
  strengthScore: number;
}

export interface TradeSetup {
  pair: string;
  direction: "BUY" | "SELL";
  reasoning: string;
  probability: number;
  structure: string;
  tier: 1 | 2;
}

export interface DirectionalEntry {
  pair: string;
  direction: "BUY" | "SELL";
  probability: number;
  structure: string;
}

export interface DirectionalMatrix {
  usdMajors: DirectionalEntry[];
  eurCrosses: DirectionalEntry[];
  gbpCrosses: DirectionalEntry[];
  audCrosses: DirectionalEntry[];
  cadCrosses: DirectionalEntry[];
  nzdCrosses: DirectionalEntry[];
  exoticPairs: DirectionalEntry[];
}

export interface TradingBiasCard {
  pair: string;
  bias: "LONG" | "SHORT" | "NEUTRAL";
  reasoning: string;
  probability: number;
}

export interface FullCotAnalysis {
  currencyAnalysis: CurrencyAnalysis[];
  bitcoinAnalysis: InstrumentAnalysis | null;
  metalsAnalysis: InstrumentAnalysis[];
  oilAnalysis: InstrumentAnalysis | null;
  indicesAnalysis: InstrumentAnalysis[];
  institutionalThemes: { buying: string[]; selling: string[]; shortCovering: string[] };
  currencyRankings: CurrencyRanking[];
  strengthScores: { currency: string; score: number }[];
  highProbabilitySetups: TradeSetup[];
  directionalMatrix: DirectionalMatrix;
  tradingBias: TradingBiasCard[];
}

export async function generateCotAnalysis(
  cotData: { currencies: ParsedCotData[]; others: ParsedCotData[]; reportDate: string }
): Promise<FullCotAnalysis> {
  const { currencies, others, reportDate } = cotData;
  const currencyDataStr = currencies.map(c =>
    `${c.symbol}: Longs=${c.longs}, Shorts=${c.shorts}, Net=${c.netPositions}, ChangeLongs=${c.changeLongs}, ChangeShorts=${c.changeShorts}, NetChange=${c.netChange}, OI=${c.openInterest}, OIChange=${c.oiChange}, AssetMgrLong=${c.assetMgrLong}, AssetMgrShort=${c.assetMgrShort}, AssetMgrNetChange=${c.assetMgrNetChange}`
  ).join("\n");

  const otherDataStr = others.map(c =>
    `${c.symbol} (${c.name}): Longs=${c.longs}, Shorts=${c.shorts}, Net=${c.netPositions}, ChangeLongs=${c.changeLongs}, ChangeShorts=${c.changeShorts}, NetChange=${c.netChange}, OI=${c.openInterest}, OIChange=${c.oiChange}, AssetMgrLong=${c.assetMgrLong}, AssetMgrShort=${c.assetMgrShort}`
  ).join("\n");

  const prompt = `You are an expert institutional FX and commodities analyst. Analyze the following CFTC COT Leveraged Funds data for report date ${reportDate} and produce a comprehensive report.

CURRENCY LEVERAGED FUNDS DATA:
${currencyDataStr}

OTHER INSTRUMENTS LEVERAGED FUNDS DATA:
${otherDataStr}

Produce a JSON response with this EXACT structure. All probabilities should be realistic percentages (50-95%). Bias types: "Bullish continuation", "Bearish continuation", "Bullish retracement", "Bearish retracement", "Bullish reversal", "Bearish reversal". Structure types: "Continuation", "Retracement", "Reversal".

The 26-pair directional matrix must include:
- USD Majors: EURUSD, GBPUSD, AUDUSD, NZDUSD, USDCAD, USDCHF, USDJPY
- EUR Crosses: EURGBP, EURAUD, EURCAD, EURCHF, EURJPY, EURNZD
- GBP Crosses: GBPJPY, GBPCAD, GBPAUD, GBPCHF, GBPNZD
- AUD Crosses: AUDJPY, AUDCAD, AUDCHF, AUDNZD
- CAD Crosses: CADJPY, CADCHF
- NZD Crosses: NZDJPY, NZDCHF
- Exotic Pairs: USDMXN, USDZAR, EURMXN, GBPZAR

For high probability setups, identify Tier 1 (>=90% probability) and Tier 2 (80-89%) trades based on strongest vs weakest currency positioning.

For trading bias cards, provide LONG/SHORT/NEUTRAL for all 7 USD major pairs plus top cross pairs (total ~15 pairs).

Analyze each currency's institutional positioning carefully - look at whether funds are adding longs, closing shorts, building shorts, or liquidating longs.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: "You are a professional institutional trading analyst. Return ONLY valid JSON matching the requested schema. No markdown, no code blocks, just pure JSON." },
      { role: "user", content: prompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "cot_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            currencyAnalysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  symbol: { type: "string" },
                  interpretation: { type: "string" },
                  directionalBias: { type: "string" },
                  probability: { type: "number" }
                },
                required: ["symbol", "interpretation", "directionalBias", "probability"],
                additionalProperties: false
              }
            },
            bitcoinAnalysis: {
              type: "object",
              properties: {
                interpretation: { type: "string" },
                bias: { type: "string" },
                probability: { type: "number" }
              },
              required: ["interpretation", "bias", "probability"],
              additionalProperties: false
            },
            metalsAnalysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  symbol: { type: "string" },
                  interpretation: { type: "string" },
                  bias: { type: "string" },
                  probability: { type: "number" }
                },
                required: ["symbol", "interpretation", "bias", "probability"],
                additionalProperties: false
              }
            },
            oilAnalysis: {
              type: "object",
              properties: {
                interpretation: { type: "string" },
                bias: { type: "string" },
                probability: { type: "number" }
              },
              required: ["interpretation", "bias", "probability"],
              additionalProperties: false
            },
            indicesAnalysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  symbol: { type: "string" },
                  interpretation: { type: "string" },
                  bias: { type: "string" },
                  probability: { type: "number" }
                },
                required: ["symbol", "interpretation", "bias", "probability"],
                additionalProperties: false
              }
            },
            institutionalThemes: {
              type: "object",
              properties: {
                buying: { type: "array", items: { type: "string" } },
                selling: { type: "array", items: { type: "string" } },
                shortCovering: { type: "array", items: { type: "string" } }
              },
              required: ["buying", "selling", "shortCovering"],
              additionalProperties: false
            },
            currencyRankings: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  rank: { type: "number" },
                  currency: { type: "string" },
                  institutionalBias: { type: "string" },
                  strengthScore: { type: "number" }
                },
                required: ["rank", "currency", "institutionalBias", "strengthScore"],
                additionalProperties: false
              }
            },
            highProbabilitySetups: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pair: { type: "string" },
                  direction: { type: "string" },
                  reasoning: { type: "string" },
                  probability: { type: "number" },
                  structure: { type: "string" },
                  tier: { type: "number" }
                },
                required: ["pair", "direction", "reasoning", "probability", "structure", "tier"],
                additionalProperties: false
              }
            },
            directionalMatrix: {
              type: "object",
              properties: {
                usdMajors: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                eurCrosses: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                gbpCrosses: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                audCrosses: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                cadCrosses: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                nzdCrosses: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } },
                exoticPairs: { type: "array", items: { type: "object", properties: { pair: { type: "string" }, direction: { type: "string" }, probability: { type: "number" }, structure: { type: "string" } }, required: ["pair", "direction", "probability", "structure"], additionalProperties: false } }
              },
              required: ["usdMajors", "eurCrosses", "gbpCrosses", "audCrosses", "cadCrosses", "nzdCrosses", "exoticPairs"],
              additionalProperties: false
            },
            tradingBias: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pair: { type: "string" },
                  bias: { type: "string" },
                  reasoning: { type: "string" },
                  probability: { type: "number" }
                },
                required: ["pair", "bias", "reasoning", "probability"],
                additionalProperties: false
              }
            }
          },
          required: ["currencyAnalysis", "bitcoinAnalysis", "metalsAnalysis", "oilAnalysis", "indicesAnalysis", "institutionalThemes", "currencyRankings", "highProbabilitySetups", "directionalMatrix", "tradingBias"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("LLM returned empty response");
  }

  const parsed = JSON.parse(content);

  // Merge raw COT data into the analysis
  const currencyAnalysis: CurrencyAnalysis[] = currencies.map(c => {
    const llmData = parsed.currencyAnalysis.find((a: any) => a.symbol === c.symbol) || {};
    return {
      symbol: c.symbol,
      name: c.name,
      netChange: c.netChange,
      netPositions: c.netPositions,
      changeLongs: c.changeLongs,
      changeShorts: c.changeShorts,
      openInterest: c.openInterest,
      oiChange: c.oiChange,
      interpretation: llmData.interpretation || "Data pending analysis",
      directionalBias: llmData.directionalBias || "Neutral",
      probability: llmData.probability || 50,
    };
  });

  const btcRaw = others.find(o => o.symbol === "BTC");
  const bitcoinAnalysis: InstrumentAnalysis | null = btcRaw ? {
    symbol: "BTC",
    name: "Bitcoin",
    netChange: btcRaw.netChange,
    netPositions: btcRaw.netPositions,
    longs: btcRaw.longs,
    shorts: btcRaw.shorts,
    oiChange: btcRaw.oiChange,
    interpretation: parsed.bitcoinAnalysis?.interpretation || "",
    bias: parsed.bitcoinAnalysis?.bias || "Neutral",
    probability: parsed.bitcoinAnalysis?.probability || 50,
  } : null;

  const metalsAnalysis: InstrumentAnalysis[] = ["GOLD", "SILVER"].map(sym => {
    const raw = others.find(o => o.symbol === sym);
    const llm = parsed.metalsAnalysis?.find((a: any) => a.symbol === sym) || {};
    return {
      symbol: sym,
      name: sym === "GOLD" ? "Gold" : "Silver",
      netChange: raw?.netChange || 0,
      netPositions: raw?.netPositions || 0,
      longs: raw?.longs || 0,
      shorts: raw?.shorts || 0,
      oiChange: raw?.oiChange || 0,
      interpretation: llm.interpretation || "",
      bias: llm.bias || "Neutral",
      probability: llm.probability || 50,
    };
  });

  const wtiRaw = others.find(o => o.symbol === "WTI");
  const oilAnalysis: InstrumentAnalysis | null = wtiRaw ? {
    symbol: "WTI",
    name: "WTI Crude Oil",
    netChange: wtiRaw.netChange,
    netPositions: wtiRaw.netPositions,
    longs: wtiRaw.longs,
    shorts: wtiRaw.shorts,
    oiChange: wtiRaw.oiChange,
    interpretation: parsed.oilAnalysis?.interpretation || "",
    bias: parsed.oilAnalysis?.bias || "Neutral",
    probability: parsed.oilAnalysis?.probability || 50,
  } : null;

  const indicesAnalysis: InstrumentAnalysis[] = ["SP500", "NASDAQ", "VIX"].map(sym => {
    const raw = others.find(o => o.symbol === sym);
    const llm = parsed.indicesAnalysis?.find((a: any) => a.symbol === sym) || {};
    return {
      symbol: sym,
      name: sym === "SP500" ? "S&P 500" : sym === "NASDAQ" ? "Nasdaq" : "VIX",
      netChange: raw?.netChange || 0,
      netPositions: raw?.netPositions || 0,
      longs: raw?.longs || 0,
      shorts: raw?.shorts || 0,
      oiChange: raw?.oiChange || 0,
      interpretation: llm.interpretation || "",
      bias: llm.bias || "Neutral",
      probability: llm.probability || 50,
    };
  });

  return {
    currencyAnalysis,
    bitcoinAnalysis,
    metalsAnalysis,
    oilAnalysis,
    indicesAnalysis,
    institutionalThemes: parsed.institutionalThemes || { buying: [], selling: [], shortCovering: [] },
    currencyRankings: parsed.currencyRankings || [],
    strengthScores: (parsed.currencyRankings || []).map((r: any) => ({ currency: r.currency, score: r.strengthScore })),
    highProbabilitySetups: parsed.highProbabilitySetups || [],
    directionalMatrix: parsed.directionalMatrix || { usdMajors: [], eurCrosses: [], gbpCrosses: [], audCrosses: [], cadCrosses: [], nzdCrosses: [], exoticPairs: [] },
    tradingBias: parsed.tradingBias || [],
  };
}
