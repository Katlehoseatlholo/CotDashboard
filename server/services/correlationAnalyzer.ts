import type { SignalHistory } from "../../drizzle/schema";

/**
 * Signal Correlation Matrix service that analyzes relationships
 * between different currency pairs based on signal movements
 */

export interface CorrelationData {
  pair1: string;
  pair2: string;
  correlation: number; // -1 to 1
  strength: "very_strong" | "strong" | "moderate" | "weak" | "very_weak";
  direction: "positive" | "negative";
  sampleSize: number;
  lastUpdated: Date;
}

export interface CorrelationMatrix {
  pairs: string[];
  correlations: Record<string, Record<string, number>>;
  generatedAt: Date;
}

/**
 * Calculate Pearson correlation coefficient between two arrays
 */
function calculatePearsonCorrelation(arr1: number[], arr2: number[]): number {
  if (arr1.length !== arr2.length || arr1.length < 2) {
    return 0;
  }

  const n = arr1.length;
  let sum1 = 0,
    sum2 = 0,
    sum1Sq = 0,
    sum2Sq = 0,
    pSum = 0;

  for (let i = 0; i < n; i++) {
    sum1 += arr1[i];
    sum2 += arr2[i];
    sum1Sq += arr1[i] * arr1[i];
    sum2Sq += arr2[i] * arr2[i];
    pSum += arr1[i] * arr2[i];
  }

  const numerator = pSum - (sum1 * sum2) / n;
  const denominator = Math.sqrt((sum1Sq - (sum1 * sum1) / n) * (sum2Sq - (sum2 * sum2) / n));

  if (denominator === 0) {
    return 0;
  }

  return numerator / denominator;
}

/**
 * Convert correlation coefficient to strength description
 */
function getCorrelationStrength(correlation: number): "very_strong" | "strong" | "moderate" | "weak" | "very_weak" {
  const absCorr = Math.abs(correlation);

  if (absCorr >= 0.9) return "very_strong";
  if (absCorr >= 0.7) return "strong";
  if (absCorr >= 0.5) return "moderate";
  if (absCorr >= 0.3) return "weak";
  return "very_weak";
}

/**
 * Get unique pairs from signals
 */
function getUniquePairs(signals: SignalHistory[]): string[] {
  const pairs = new Set(signals.map(s => s.pair));
  return Array.from(pairs).sort();
}

/**
 * Convert signal direction to numeric value for correlation calculation
 * LONG = 1, SHORT = -1
 */
function signalToNumeric(signal: SignalHistory): number {
  return signal.direction === "LONG" ? 1 : -1;
}

/**
 * Calculate correlation between two pairs based on signal history
 */
export function calculatePairCorrelation(
  pair1Signals: SignalHistory[],
  pair2Signals: SignalHistory[]
): CorrelationData | null {
  if (pair1Signals.length === 0 || pair2Signals.length === 0) {
    return null;
  }

  // Get pair names
  const pair1 = pair1Signals[0].pair;
  const pair2 = pair2Signals[0].pair;

  if (!pair1 || !pair2) {
    return null;
  }

  // Sort signals by date
  const sorted1 = [...pair1Signals].sort((a, b) => new Date(a.openedAt).getTime() - new Date(b.openedAt).getTime());
  const sorted2 = [...pair2Signals].sort((a, b) => new Date(a.openedAt).getTime() - new Date(b.openedAt).getTime());

  // Create time-aligned arrays
  const values1: number[] = [];
  const values2: number[] = [];

  // Find overlapping time periods
  for (const signal1 of sorted1) {
    const time1 = new Date(signal1.openedAt).getTime();

    // Find closest signal in pair2
    let closestSignal2 = null;
    let minTimeDiff = Infinity;

    for (const signal2 of sorted2) {
      const time2 = new Date(signal2.openedAt).getTime();
      const timeDiff = Math.abs(time1 - time2);

      // Only consider signals within 7 days of each other
      if (timeDiff < 7 * 24 * 60 * 60 * 1000 && timeDiff < minTimeDiff) {
        minTimeDiff = timeDiff;
        closestSignal2 = signal2;
      }
    }

    if (closestSignal2) {
      values1.push(signalToNumeric(signal1));
      values2.push(signalToNumeric(closestSignal2));
    }
  }

  if (values1.length < 2) {
    return null;
  }

  const correlation = calculatePearsonCorrelation(values1, values2);
  const strength = getCorrelationStrength(correlation);
  const direction = correlation >= 0 ? "positive" : "negative";

  return {
    pair1,
    pair2,
    correlation: Math.round(correlation * 1000) / 1000,
    strength,
    direction,
    sampleSize: values1.length,
    lastUpdated: new Date(),
  };
}

/**
 * Generate correlation matrix for all pairs
 */
export function generateCorrelationMatrix(signals: SignalHistory[]): CorrelationMatrix {
  const pairs = getUniquePairs(signals);
  const correlations: Record<string, Record<string, number>> = {};

  // Initialize correlation matrix
  for (const pair of pairs) {
    correlations[pair] = {};
    for (const otherPair of pairs) {
      correlations[pair][otherPair] = pair === otherPair ? 1 : 0;
    }
  }

  // Calculate correlations
  for (let i = 0; i < pairs.length; i++) {
    for (let j = i + 1; j < pairs.length; j++) {
      const pair1 = pairs[i];
      const pair2 = pairs[j];

      const pair1Signals = signals.filter(s => s.pair === pair1);
      const pair2Signals = signals.filter(s => s.pair === pair2);

      const corrData = calculatePairCorrelation(pair1Signals, pair2Signals);

      if (corrData) {
        correlations[pair1][pair2] = corrData.correlation;
        correlations[pair2][pair1] = corrData.correlation;
      }
    }
  }

  return {
    pairs,
    correlations,
    generatedAt: new Date(),
  };
}

/**
 * Get top correlated pairs (positive or negative)
 */
export function getTopCorrelations(
  matrix: CorrelationMatrix,
  limit: number = 10,
  type: "positive" | "negative" | "all" = "all"
): CorrelationData[] {
  const correlations: CorrelationData[] = [];

  for (let i = 0; i < matrix.pairs.length; i++) {
    for (let j = i + 1; j < matrix.pairs.length; j++) {
      const pair1 = matrix.pairs[i];
      const pair2 = matrix.pairs[j];
      const correlation = matrix.correlations[pair1][pair2];

      if (type === "positive" && correlation < 0) continue;
      if (type === "negative" && correlation > 0) continue;

      correlations.push({
        pair1,
        pair2,
        correlation,
        strength: getCorrelationStrength(correlation),
        direction: correlation >= 0 ? "positive" : "negative",
        sampleSize: 0,
        lastUpdated: matrix.generatedAt,
      });
    }
  }

  // Sort by absolute correlation value (descending)
  correlations.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

  return correlations.slice(0, limit);
}

/**
 * Get correlation summary statistics
 */
export function getCorrelationStats(matrix: CorrelationMatrix) {
  const correlations: number[] = [];

  for (let i = 0; i < matrix.pairs.length; i++) {
    for (let j = i + 1; j < matrix.pairs.length; j++) {
      const pair1 = matrix.pairs[i];
      const pair2 = matrix.pairs[j];
      correlations.push(matrix.correlations[pair1][pair2]);
    }
  }

  if (correlations.length === 0) {
    return {
      avgCorrelation: 0,
      maxCorrelation: 0,
      minCorrelation: 0,
      strongPositive: 0,
      strongNegative: 0,
      pairCount: matrix.pairs.length,
    };
  }

  const avgCorrelation = correlations.reduce((a, b) => a + b, 0) / correlations.length;
  const maxCorrelation = Math.max(...correlations);
  const minCorrelation = Math.min(...correlations);

  const strongPositive = correlations.filter(c => c >= 0.7).length;
  const strongNegative = correlations.filter(c => c <= -0.7).length;

  return {
    avgCorrelation: Math.round(avgCorrelation * 1000) / 1000,
    maxCorrelation: Math.round(maxCorrelation * 1000) / 1000,
    minCorrelation: Math.round(minCorrelation * 1000) / 1000,
    strongPositive,
    strongNegative,
    pairCount: matrix.pairs.length,
  };
}

/**
 * Find pairs that move together (positive correlation)
 * Useful for identifying portfolio redundancy
 */
export function findCorrelatedPairs(
  matrix: CorrelationMatrix,
  threshold: number = 0.7
): Array<{ pair1: string; pair2: string; correlation: number }> {
  const pairs: Array<{ pair1: string; pair2: string; correlation: number }> = [];

  for (let i = 0; i < matrix.pairs.length; i++) {
    for (let j = i + 1; j < matrix.pairs.length; j++) {
      const pair1 = matrix.pairs[i];
      const pair2 = matrix.pairs[j];
      const correlation = matrix.correlations[pair1][pair2];

      if (correlation >= threshold) {
        pairs.push({ pair1, pair2, correlation });
      }
    }
  }

  return pairs.sort((a, b) => b.correlation - a.correlation);
}

/**
 * Find pairs that move opposite (negative correlation)
 * Useful for hedging strategies
 */
export function findDivergentPairs(
  matrix: CorrelationMatrix,
  threshold: number = -0.7
): Array<{ pair1: string; pair2: string; correlation: number }> {
  const pairs: Array<{ pair1: string; pair2: string; correlation: number }> = [];

  for (let i = 0; i < matrix.pairs.length; i++) {
    for (let j = i + 1; j < matrix.pairs.length; j++) {
      const pair1 = matrix.pairs[i];
      const pair2 = matrix.pairs[j];
      const correlation = matrix.correlations[pair1][pair2];

      if (correlation <= threshold) {
        pairs.push({ pair1, pair2, correlation });
      }
    }
  }

  return pairs.sort((a, b) => a.correlation - b.correlation);
}
