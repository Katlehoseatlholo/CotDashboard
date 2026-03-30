import { createSignal } from "../db";
import type { CotReport, CbReport } from "../../drizzle/schema";

/**
 * Signal generation service that automatically creates trading signals
 * from COT and Central Bank reports based on institutional positioning
 * and policy expectations.
 */

export interface GeneratedSignal {
  pair: string;
  direction: "LONG" | "SHORT";
  tier: "Tier 1" | "Tier 2" | "Tier 3";
  probability: number;
  reasoning: string;
  sourceReportId: number;
  sourceReportType: "COT" | "CB";
  weekLabel?: string;
}

/**
 * Extract signals from COT report's high probability setups
 * COT data shows institutional positioning which often precedes price moves
 */
export function extractSignalsFromCOT(cotReport: CotReport): GeneratedSignal[] {
  const signals: GeneratedSignal[] = [];

  if (!cotReport.highProbabilitySetups || !cotReport.id) {
    return signals;
  }

  try {
    const setups = Array.isArray(cotReport.highProbabilitySetups)
      ? cotReport.highProbabilitySetups
      : typeof cotReport.highProbabilitySetups === "object"
        ? Object.values(cotReport.highProbabilitySetups)
        : [];

    for (const setup of setups) {
      if (!setup || typeof setup !== "object") continue;

      const setupObj = setup as any;

      // Extract pair and direction
      const pair = setupObj.pair || setupObj.symbol || "";
      const direction = (setupObj.direction || "").toUpperCase();

      if (!pair || !["LONG", "SHORT"].includes(direction)) {
        continue;
      }

      // Determine tier based on confidence/probability
      const probability = setupObj.probability || setupObj.confidence || 65;
      let tier: "Tier 1" | "Tier 2" | "Tier 3" = "Tier 2";

      if (probability >= 80) {
        tier = "Tier 1";
      } else if (probability < 60) {
        tier = "Tier 3";
      }

      // Build reasoning from setup details
      const reasoning = buildCOTReasoning(setupObj, pair, direction);

      signals.push({
        pair: pair.toUpperCase(),
        direction: direction as "LONG" | "SHORT",
        tier,
        probability: Math.min(100, Math.max(0, probability)),
        reasoning,
        sourceReportId: cotReport.id,
        sourceReportType: "COT",
        weekLabel: cotReport.weekLabel,
      });
    }
  } catch (error) {
    console.error("[SignalGenerator] Error extracting COT signals:", error);
  }

  return signals;
}

/**
 * Extract signals from CB report's highest probability trades
 * CB policy shifts and rate expectations drive currency moves
 */
export function extractSignalsFromCB(cbReport: CbReport): GeneratedSignal[] {
  const signals: GeneratedSignal[] = [];

  if (!cbReport.highestProbTrades || !cbReport.id) {
    return signals;
  }

  try {
    const trades = Array.isArray(cbReport.highestProbTrades)
      ? cbReport.highestProbTrades
      : typeof cbReport.highestProbTrades === "object"
        ? Object.values(cbReport.highestProbTrades)
        : [];

    for (const trade of trades) {
      if (!trade || typeof trade !== "object") continue;

      const tradeObj = trade as any;

      // Extract pair and direction
      const pair = tradeObj.pair || tradeObj.symbol || "";
      const direction = (tradeObj.direction || "").toUpperCase();

      if (!pair || !["LONG", "SHORT"].includes(direction)) {
        continue;
      }

      // CB trades are ranked by probability - use rank to infer confidence
      // Rank 1-2 = Tier 1 (80%+), Rank 3-4 = Tier 2 (65-79%), Rank 5+ = Tier 3 (<65%)
      const rank = tradeObj.rank || 5;
      let probability = 75;
      let tier: "Tier 1" | "Tier 2" | "Tier 3" = "Tier 2";

      if (rank <= 2) {
        probability = 82;
        tier = "Tier 1";
      } else if (rank <= 4) {
        probability = 72;
        tier = "Tier 2";
      } else {
        probability = 58;
        tier = "Tier 3";
      }

      // Build reasoning from CB analysis
      const reasoning = buildCBReasoning(tradeObj, cbReport, pair, direction);

      signals.push({
        pair: pair.toUpperCase(),
        direction: direction as "LONG" | "SHORT",
        tier,
        probability: Math.min(100, Math.max(0, probability)),
        reasoning,
        sourceReportId: cbReport.id,
        sourceReportType: "CB",
        weekLabel: cbReport.reportMonth,
      });
    }
  } catch (error) {
    console.error("[SignalGenerator] Error extracting CB signals:", error);
  }

  return signals;
}

/**
 * Build detailed reasoning for COT-based signals
 */
function buildCOTReasoning(
  setup: any,
  pair: string,
  direction: string
): string {
  const parts: string[] = [];

  parts.push(`COT Signal: ${direction} ${pair}`);

  if (setup.reasoning) {
    parts.push(`Reasoning: ${setup.reasoning}`);
  }

  if (setup.netPosition) {
    parts.push(`Net Position: ${setup.netPosition}`);
  }

  if (setup.positionChange) {
    parts.push(`Position Change: ${setup.positionChange}`);
  }

  if (setup.extremeLevel) {
    parts.push(`Extreme Level: ${setup.extremeLevel}`);
  }

  if (setup.timeframe) {
    parts.push(`Timeframe: ${setup.timeframe}`);
  }

  return parts.join(" | ");
}

/**
 * Build detailed reasoning for CB-based signals
 */
function buildCBReasoning(
  trade: any,
  cbReport: CbReport,
  pair: string,
  direction: string
): string {
  const parts: string[] = [];

  parts.push(`CB Signal: ${direction} ${pair}`);

  if (trade.reasoning) {
    parts.push(`Reasoning: ${trade.reasoning}`);
  }

  if (cbReport.reportMonth) {
    parts.push(`Report: ${cbReport.reportMonth}`);
  }

  if (trade.policyShift) {
    parts.push(`Policy Shift: ${trade.policyShift}`);
  }

  if (trade.rateExpectation) {
    parts.push(`Rate Expectation: ${trade.rateExpectation}`);
  }

  if (trade.macroTheme) {
    parts.push(`Macro Theme: ${trade.macroTheme}`);
  }

  if (trade.divergence) {
    parts.push(`Divergence: ${trade.divergence}`);
  }

  return parts.join(" | ");
}

/**
 * Generate and persist signals from a COT report
 * Returns count of signals created
 */
export async function generateSignalsFromCOTReport(
  cotReport: CotReport
): Promise<number> {
  const signals = extractSignalsFromCOT(cotReport);
  let count = 0;

  for (const signal of signals) {
    try {
      await createSignal({
        pair: signal.pair,
        direction: signal.direction,
        tier: signal.tier,
        probability: signal.probability,
        reasoning: signal.reasoning,
        sourceReportId: signal.sourceReportId,
        sourceReportType: signal.sourceReportType,
        weekLabel: signal.weekLabel,
      });
      count++;
    } catch (error) {
      console.error(
        `[SignalGenerator] Failed to create signal for ${signal.pair}:`,
        error
      );
    }
  }

  if (count > 0) {
    console.log(
      `[SignalGenerator] Generated ${count} signals from COT report ${cotReport.id}`
    );
  }

  return count;
}

/**
 * Generate and persist signals from a CB report
 * Returns count of signals created
 */
export async function generateSignalsFromCBReport(
  cbReport: CbReport
): Promise<number> {
  const signals = extractSignalsFromCB(cbReport);
  let count = 0;

  for (const signal of signals) {
    try {
      await createSignal({
        pair: signal.pair,
        direction: signal.direction,
        tier: signal.tier,
        probability: signal.probability,
        reasoning: signal.reasoning,
        sourceReportId: signal.sourceReportId,
        sourceReportType: signal.sourceReportType,
        weekLabel: signal.weekLabel,
      });
      count++;
    } catch (error) {
      console.error(
        `[SignalGenerator] Failed to create signal for ${signal.pair}:`,
        error
      );
    }
  }

  if (count > 0) {
    console.log(
      `[SignalGenerator] Generated ${count} signals from CB report ${cbReport.id}`
    );
  }

  return count;
}

/**
 * Deduplicate signals by pair and direction
 * Keeps the signal with highest probability if duplicates exist
 */
export function deduplicateSignals(
  signals: GeneratedSignal[]
): GeneratedSignal[] {
  const signalMap = new Map<string, GeneratedSignal>();

  for (const signal of signals) {
    const key = `${signal.pair}:${signal.direction}`;
    const existing = signalMap.get(key);

    if (!existing || signal.probability > existing.probability) {
      signalMap.set(key, signal);
    }
  }

  return Array.from(signalMap.values());
}
