import type { SignalHistory, User } from "../../drizzle/schema";

/**
 * Signal filtering service that applies tier-based access control
 * and filters signals based on user subscription level.
 */

/**
 * Tier access levels for signals
 * - Free: Can see Tier 3 signals only (low probability, educational)
 * - Pro: Can see Tier 1, 2, 3 signals (full access)
 * - Team: Can see Tier 1, 2, 3 signals + advanced analytics
 */
export const SIGNAL_TIER_ACCESS: Record<string, string[]> = {
  free: ["Tier 3"],
  pro: ["Tier 1", "Tier 2", "Tier 3"],
  team: ["Tier 1", "Tier 2", "Tier 3"],
};

/**
 * Filter signals based on user subscription tier
 * Returns only signals the user has access to
 */
export function filterSignalsByTier(
  signals: SignalHistory[],
  userTier: string = "free"
): SignalHistory[] {
  const allowedTiers = SIGNAL_TIER_ACCESS[userTier] || SIGNAL_TIER_ACCESS.free;
  return signals.filter(signal => allowedTiers.includes(signal.tier));
}

/**
 * Get signal access level for a user
 * Returns the minimum tier required to see all signals
 */
export function getSignalAccessLevel(userTier: string): string {
  if (userTier === "team" || userTier === "pro") {
    return "Tier 1";
  }
  return "Tier 3";
}

/**
 * Check if user can view a specific signal
 */
export function canViewSignal(
  signal: SignalHistory,
  userTier: string = "free"
): boolean {
  const allowedTiers = SIGNAL_TIER_ACCESS[userTier] || SIGNAL_TIER_ACCESS.free;
  return allowedTiers.includes(signal.tier);
}

/**
 * Get signal statistics filtered by user tier
 */
export function getFilteredSignalStats(
  signals: SignalHistory[],
  userTier: string = "free"
) {
  const filtered = filterSignalsByTier(signals, userTier);

  const stats = {
    total: filtered.length,
    byTier: {
      "Tier 1": 0,
      "Tier 2": 0,
      "Tier 3": 0,
    },
    byDirection: {
      LONG: 0,
      SHORT: 0,
    },
    byOutcome: {
      win: 0,
      loss: 0,
      breakeven: 0,
      pending: 0,
    },
    winRate: 0,
    avgProbability: 0,
  };

  let totalProbability = 0;
  let outcomeCount = 0;
  let winCount = 0;

  for (const signal of filtered) {
    // Count by tier
    if (signal.tier === "Tier 1") stats.byTier["Tier 1"]++;
    else if (signal.tier === "Tier 2") stats.byTier["Tier 2"]++;
    else if (signal.tier === "Tier 3") stats.byTier["Tier 3"]++;

    // Count by direction
    if (signal.direction === "LONG") stats.byDirection.LONG++;
    else if (signal.direction === "SHORT") stats.byDirection.SHORT++;

    // Count by outcome
    if (signal.actualOutcome === "win") {
      stats.byOutcome.win++;
      winCount++;
      outcomeCount++;
    } else if (signal.actualOutcome === "loss") {
      stats.byOutcome.loss++;
      outcomeCount++;
    } else if (signal.actualOutcome === "breakeven") {
      stats.byOutcome.breakeven++;
      outcomeCount++;
    } else if (signal.actualOutcome === "pending") {
      stats.byOutcome.pending++;
    }

    // Calculate average probability
    if (signal.probability) {
      totalProbability += signal.probability;
    }
  }

  // Calculate win rate
  if (outcomeCount > 0) {
    stats.winRate = Math.round((winCount / outcomeCount) * 100);
  }

  // Calculate average probability
  if (filtered.length > 0) {
    stats.avgProbability = Math.round(totalProbability / filtered.length);
  }

  return stats;
}

/**
 * Filter signals by source report type
 */
export function filterSignalsBySource(
  signals: SignalHistory[],
  sourceType: "COT" | "CB" | "all" = "all"
): SignalHistory[] {
  if (sourceType === "all") {
    return signals;
  }
  return signals.filter(s => s.sourceReportType === sourceType);
}

/**
 * Filter signals by outcome status
 */
export function filterSignalsByOutcome(
  signals: SignalHistory[],
  outcome: "win" | "loss" | "breakeven" | "pending" | "closed" | "all" = "all"
): SignalHistory[] {
  if (outcome === "all") {
    return signals;
  }
  if (outcome === "closed") {
    return signals.filter(s => s.actualOutcome !== "pending");
  }
  return signals.filter(s => s.actualOutcome === outcome);
}

/**
 * Sort signals by probability (descending)
 */
export function sortSignalsByProbability(
  signals: SignalHistory[]
): SignalHistory[] {
  return [...signals].sort((a, b) => (b.probability || 0) - (a.probability || 0));
}

/**
 * Sort signals by date (newest first)
 */
export function sortSignalsByDate(signals: SignalHistory[]): SignalHistory[] {
  return [...signals].sort(
    (a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
  );
}

/**
 * Get high-conviction signals (Tier 1 only)
 */
export function getHighConvictionSignals(
  signals: SignalHistory[],
  userTier: string = "free"
): SignalHistory[] {
  const filtered = filterSignalsByTier(signals, userTier);
  return filtered.filter(s => s.tier === "Tier 1");
}

/**
 * Get pending signals filtered by tier
 */
export function getPendingSignalsFiltered(
  signals: SignalHistory[],
  userTier: string = "free"
): SignalHistory[] {
  const filtered = filterSignalsByTier(signals, userTier);
  return filtered.filter(s => s.actualOutcome === "pending");
}

/**
 * Get signals by pair filtered by tier
 */
export function getSignalsByPairFiltered(
  signals: SignalHistory[],
  pair: string,
  userTier: string = "free"
): SignalHistory[] {
  const filtered = filterSignalsByTier(signals, userTier);
  return filtered.filter(s => s.pair === pair.toUpperCase());
}
