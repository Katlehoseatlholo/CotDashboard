import { describe, it, expect } from "vitest";
import {
  extractSignalsFromCOT,
  extractSignalsFromCB,
  deduplicateSignals,
} from "./signalGenerator";
import type { CotReport, CbReport } from "../../drizzle/schema";

describe("Signal Generation Service", () => {
  describe("extractSignalsFromCOT", () => {
    it("should extract signals from COT report with high probability setups", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "EURUSD",
            direction: "LONG",
            probability: 85,
            reasoning: "Strong institutional positioning",
            netPosition: "Bullish",
            timeframe: "Weekly",
          },
          {
            pair: "GBPUSD",
            direction: "SHORT",
            probability: 72,
            reasoning: "Weak positioning",
            netPosition: "Bearish",
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);

      expect(signals).toHaveLength(2);
      expect(signals[0].pair).toBe("EURUSD");
      expect(signals[0].direction).toBe("LONG");
      expect(signals[0].tier).toBe("Tier 1");
      expect(signals[0].probability).toBe(85);
      expect(signals[0].sourceReportType).toBe("COT");
      expect(signals[0].sourceReportId).toBe(1);

      expect(signals[1].pair).toBe("GBPUSD");
      expect(signals[1].direction).toBe("SHORT");
      expect(signals[1].tier).toBe("Tier 2");
      expect(signals[1].probability).toBe(72);
    });

    it("should assign Tier 1 for high probability (>=80)", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "USDJPY",
            direction: "LONG",
            probability: 80,
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals[0].tier).toBe("Tier 1");
    });

    it("should assign Tier 2 for medium probability (60-79)", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "AUDUSD",
            direction: "SHORT",
            probability: 65,
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals[0].tier).toBe("Tier 2");
    });

    it("should assign Tier 3 for low probability (<60)", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "NZDUSD",
            direction: "LONG",
            probability: 55,
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals[0].tier).toBe("Tier 3");
    });

    it("should handle empty high probability setups", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals).toHaveLength(0);
    });

    it("should handle null high probability setups", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: null,
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals).toHaveLength(0);
    });

    it("should skip invalid direction values", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "EURUSD",
            direction: "INVALID",
            probability: 75,
          },
          {
            pair: "GBPUSD",
            direction: "LONG",
            probability: 70,
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals).toHaveLength(1);
      expect(signals[0].pair).toBe("GBPUSD");
    });

    it("should clamp probability to 0-100 range", () => {
      const mockCotReport: Partial<CotReport> = {
        id: 1,
        weekLabel: "Week 12 2026",
        highProbabilitySetups: [
          {
            pair: "EURUSD",
            direction: "LONG",
            probability: 150,
          },
          {
            pair: "GBPUSD",
            direction: "SHORT",
            probability: -50,
          },
        ],
      };

      const signals = extractSignalsFromCOT(mockCotReport as CotReport);
      expect(signals[0].probability).toBe(100);
      expect(signals[1].probability).toBe(0);
    });
  });

  describe("extractSignalsFromCB", () => {
    it("should extract signals from CB report with highest probability trades", () => {
      const mockCbReport: Partial<CbReport> = {
        id: 1,
        reportMonth: "March 2026",
        highestProbTrades: [
          {
            pair: "EURUSD",
            direction: "LONG",
            probability: 80,
            reasoning: "ECB hawkish pivot",
            policyShift: "Tightening",
          },
          {
            pair: "USDJPY",
            direction: "SHORT",
            probability: 75,
            reasoning: "BOJ dovish",
            rateExpectation: "Lower rates",
          },
        ],
      };

      const signals = extractSignalsFromCB(mockCbReport as CbReport);

      expect(signals).toHaveLength(2);
      expect(signals[0].pair).toBe("EURUSD");
      expect(signals[0].direction).toBe("LONG");
      expect(signals[0].tier).toBe("Tier 1");
      expect(signals[0].sourceReportType).toBe("CB");
      expect(signals[0].sourceReportId).toBe(1);

      expect(signals[1].pair).toBe("USDJPY");
      expect(signals[1].tier).toBe("Tier 1");
    });

    it("should assign Tier 2 for CB signals with lower probability (<65)", () => {
      const mockCbReport: Partial<CbReport> = {
        id: 1,
        reportMonth: "March 2026",
        highestProbTrades: [
          {
            pair: "GBPUSD",
            direction: "SHORT",
            probability: 60,
          },
        ],
      };

      const signals = extractSignalsFromCB(mockCbReport as CbReport);
      expect(signals[0].tier).toBe("Tier 2");
    });

    it("should handle empty highest probability trades", () => {
      const mockCbReport: Partial<CbReport> = {
        id: 1,
        reportMonth: "March 2026",
        highestProbTrades: [],
      };

      const signals = extractSignalsFromCB(mockCbReport as CbReport);
      expect(signals).toHaveLength(0);
    });

    it("should include report month in weekLabel", () => {
      const mockCbReport: Partial<CbReport> = {
        id: 1,
        reportMonth: "March 2026",
        highestProbTrades: [
          {
            pair: "EURUSD",
            direction: "LONG",
            probability: 75,
          },
        ],
      };

      const signals = extractSignalsFromCB(mockCbReport as CbReport);
      expect(signals[0].weekLabel).toBe("March 2026");
    });
  });

  describe("deduplicateSignals", () => {
    it("should keep signal with highest probability for duplicate pairs", () => {
      const signals = [
        {
          pair: "EURUSD",
          direction: "LONG" as const,
          tier: "Tier 2" as const,
          probability: 70,
          reasoning: "First signal",
          sourceReportId: 1,
          sourceReportType: "COT" as const,
        },
        {
          pair: "EURUSD",
          direction: "LONG" as const,
          tier: "Tier 1" as const,
          probability: 85,
          reasoning: "Second signal with higher probability",
          sourceReportId: 2,
          sourceReportType: "CB" as const,
        },
      ];

      const deduplicated = deduplicateSignals(signals);

      expect(deduplicated).toHaveLength(1);
      expect(deduplicated[0].probability).toBe(85);
      expect(deduplicated[0].sourceReportId).toBe(2);
    });

    it("should keep different direction signals for same pair", () => {
      const signals = [
        {
          pair: "EURUSD",
          direction: "LONG" as const,
          tier: "Tier 1" as const,
          probability: 80,
          reasoning: "Long signal",
          sourceReportId: 1,
          sourceReportType: "COT" as const,
        },
        {
          pair: "EURUSD",
          direction: "SHORT" as const,
          tier: "Tier 2" as const,
          probability: 70,
          reasoning: "Short signal",
          sourceReportId: 2,
          sourceReportType: "COT" as const,
        },
      ];

      const deduplicated = deduplicateSignals(signals);

      expect(deduplicated).toHaveLength(2);
    });

    it("should handle empty signals array", () => {
      const deduplicated = deduplicateSignals([]);
      expect(deduplicated).toHaveLength(0);
    });

    it("should preserve unique signals", () => {
      const signals = [
        {
          pair: "EURUSD",
          direction: "LONG" as const,
          tier: "Tier 1" as const,
          probability: 80,
          reasoning: "Signal 1",
          sourceReportId: 1,
          sourceReportType: "COT" as const,
        },
        {
          pair: "GBPUSD",
          direction: "SHORT" as const,
          tier: "Tier 2" as const,
          probability: 70,
          reasoning: "Signal 2",
          sourceReportId: 2,
          sourceReportType: "COT" as const,
        },
      ];

      const deduplicated = deduplicateSignals(signals);

      expect(deduplicated).toHaveLength(2);
    });
  });
});
