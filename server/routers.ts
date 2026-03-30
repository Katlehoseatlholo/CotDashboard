import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";

import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, proProcedure, teamProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema";
import { notifyOwner } from "./_core/notification";
import {
  getAllUsers, getPendingUsers, updateUserStatus, getUserByOpenId,
  createCotReport, updateCotReport, getLatestCotReport, getCotReportById, getCotReportArchive,
  upsertMarketSentiment, getMarketSentiment,
  upsertCentralBankRate, getCentralBankRates,
  upsertFundamentals, getFundamentals,
  createCbReport, updateCbReport, getLatestCbReport, getCbReportById, getCbReportArchive,
  createPairReport, updatePairReport, getLatestPairReport, getPairReportById,
  getLatestPairReports, getPairReportArchive, getAllPairReportArchive,
  createSignal, updateSignal, getSignalHistory, getPendingSignals, getSignalStats,
  createTradingAccount, getTradingAccounts, updateTradingAccount, deleteTradingAccount,
  createJournalTrade, getJournalTrades, updateJournalTrade, deleteJournalTrade, bulkCreateJournalTrades,
  getDb,
} from "./db";
import { fetchLatestCotData, getWeekLabel } from "./services/cotFetcher";
import { generateCotAnalysis } from "./services/cotAnalyzer";
import { fetchMarketSentimentData, getCentralBankData, getFundamentalsData } from "./services/marketDataFetcher";
import { generateCBInstitutionalReport } from "./services/cbAnalyzer";
import { generatePairReportCard, ALL_PAIRS } from "./services/pairReportAnalyzer";
import { ACADEMY_DOCUMENTS, ACADEMY_CATEGORIES } from "@shared/academyContent";
import { fetchEconomicCalendar, fetchCorrelationData } from "./services/marketDataFetcher";
import { generateSignalsFromCOTReport, generateSignalsFromCBReport } from "./services/signalGenerator";
import { filterSignalsByTier, getFilteredSignalStats, getPendingSignalsFiltered } from "./services/signalFilter";

// ─── Trading Journal Router (defined before appRouter to avoid hoisting issues) ───
const journalRouter = router({
  // Account management
  getAccounts: protectedProcedure.query(async ({ ctx }) => {
    return getTradingAccounts(ctx.user.id);
  }),
  createAccount: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      broker: z.string().optional(),
      accountNumber: z.string().optional(),
      currency: z.string().default("USD"),
      initialBalance: z.number().default(0),
      platform: z.enum(["MT4", "MT5", "cTrader", "TradingView", "Manual"]).default("Manual"),
    }))
    .mutation(async ({ ctx, input }) => {
      const id = await createTradingAccount({
        userId: ctx.user.id,
        name: input.name,
        broker: input.broker,
        accountNumber: input.accountNumber,
        currency: input.currency,
        initialBalance: Math.round(input.initialBalance * 100),
        currentBalance: Math.round(input.initialBalance * 100),
        platform: input.platform,
        isActive: true,
      });
      return { id };
    }),
  updateAccount: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      broker: z.string().optional(),
      currentBalance: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, currentBalance, ...rest } = input;
      const data: any = { ...rest };
      if (currentBalance !== undefined) data.currentBalance = Math.round(currentBalance * 100);
      await updateTradingAccount(id, ctx.user.id, data);
      return { success: true };
    }),
  deleteAccount: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteTradingAccount(input.id, ctx.user.id);
      return { success: true };
    }),
  getTrades: protectedProcedure
    .input(z.object({ accountId: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      return getJournalTrades(ctx.user.id, input.accountId);
    }),
  addTrade: protectedProcedure
    .input(z.object({
      accountId: z.number(),
      pair: z.string(),
      direction: z.enum(["BUY", "SELL"]),
      lotSize: z.string(),
      entryPrice: z.string(),
      exitPrice: z.string().optional(),
      stopLoss: z.string().optional(),
      takeProfit: z.string().optional(),
      openTime: z.string(),
      closeTime: z.string().optional(),
      profitLoss: z.number().optional(),
      pips: z.string().optional(),
      commission: z.number().optional(),
      swap: z.number().optional(),
      riskAmount: z.number().optional(),
      riskPercent: z.string().optional(),
      riskRewardRatio: z.string().optional(),
      status: z.enum(["open", "closed", "cancelled"]).default("open"),
      strategy: z.string().optional(),
      setup: z.string().optional(),
      notes: z.string().optional(),
      tags: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const id = await createJournalTrade({
        userId: ctx.user.id,
        accountId: input.accountId,
        pair: input.pair.toUpperCase(),
        direction: input.direction,
        lotSize: input.lotSize,
        entryPrice: input.entryPrice,
        exitPrice: input.exitPrice,
        stopLoss: input.stopLoss,
        takeProfit: input.takeProfit,
        openTime: new Date(input.openTime),
        closeTime: input.closeTime ? new Date(input.closeTime) : undefined,
        profitLoss: input.profitLoss !== undefined ? Math.round(input.profitLoss * 100) : undefined,
        pips: input.pips,
        commission: input.commission !== undefined ? Math.round(input.commission * 100) : 0,
        swap: input.swap !== undefined ? Math.round(input.swap * 100) : 0,
        riskAmount: input.riskAmount !== undefined ? Math.round(input.riskAmount * 100) : undefined,
        riskPercent: input.riskPercent,
        riskRewardRatio: input.riskRewardRatio,
        status: input.status,
        strategy: input.strategy,
        setup: input.setup,
        notes: input.notes,
        tags: input.tags || [],
      });
      return { id };
    }),
  updateTrade: protectedProcedure
    .input(z.object({
      id: z.number(),
      exitPrice: z.string().optional(),
      closeTime: z.string().optional(),
      profitLoss: z.number().optional(),
      pips: z.string().optional(),
      status: z.enum(["open", "closed", "cancelled"]).optional(),
      notes: z.string().optional(),
      tags: z.array(z.string()).optional(),
      strategy: z.string().optional(),
      setup: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, profitLoss, closeTime, ...rest } = input;
      const data: any = { ...rest };
      if (profitLoss !== undefined) data.profitLoss = Math.round(profitLoss * 100);
      if (closeTime) data.closeTime = new Date(closeTime);
      await updateJournalTrade(id, ctx.user.id, data);
      return { success: true };
    }),
  deleteTrade: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await deleteJournalTrade(input.id, ctx.user.id);
      return { success: true };
    }),
  importMT4CSV: protectedProcedure
    .input(z.object({
      accountId: z.number(),
      csvData: z.string(),
      platform: z.enum(["MT4", "MT5"]).default("MT4"),
    }))
    .mutation(async ({ ctx, input }) => {
      const lines = input.csvData.split("\n").map((l: string) => l.trim()).filter(Boolean);
      const trades: any[] = [];
      let skipped = 0;
      for (const line of lines) {
        if (line.startsWith("#") || line.startsWith("Ticket") || line.startsWith("Open Time") || line.includes("Balance") || line.includes("Deposit") || line.includes("Withdrawal") || line.includes("Credit")) continue;
        const cols = line.split("\t");
        if (cols.length < 8) { skipped++; continue; }
        try {
          const ticketId = cols[0]?.trim();
          const openTimeStr = cols[1]?.trim();
          const typeStr = (cols[2]?.trim() || "").toLowerCase();
          const size = cols[3]?.trim();
          const symbol = cols[4]?.trim()?.replace("/", "");
          const entryPrice = cols[5]?.trim();
          const sl = cols[6]?.trim();
          const tp = cols[7]?.trim();
          const closeTimeStr = cols[8]?.trim();
          const exitPrice = cols[9]?.trim();
          const commission = parseFloat(cols[10]?.trim() || "0") || 0;
          const swap = parseFloat(cols[11]?.trim() || "0") || 0;
          const profit = parseFloat(cols[12]?.trim() || "0");
          if (!symbol || !entryPrice || !openTimeStr) { skipped++; continue; }
          if (typeStr !== "buy" && typeStr !== "sell") { skipped++; continue; }
          const openTime = new Date(openTimeStr);
          if (isNaN(openTime.getTime())) { skipped++; continue; }
          const closeTime = closeTimeStr ? new Date(closeTimeStr) : undefined;
          const status = closeTime && !isNaN(closeTime.getTime()) ? "closed" : "open";
          trades.push({
            userId: ctx.user.id,
            accountId: input.accountId,
            pair: symbol.toUpperCase(),
            direction: typeStr === "buy" ? "BUY" : "SELL",
            lotSize: size || "0.01",
            entryPrice,
            exitPrice: exitPrice || undefined,
            stopLoss: sl !== "0.00000" && sl !== "0" ? sl : undefined,
            takeProfit: tp !== "0.00000" && tp !== "0" ? tp : undefined,
            openTime,
            closeTime: status === "closed" ? closeTime : undefined,
            profitLoss: status === "closed" ? Math.round(profit * 100) : undefined,
            commission: Math.round(commission * 100),
            swap: Math.round(swap * 100),
            status,
            mt4TicketId: ticketId,
            importSource: input.platform,
          });
        } catch (e) { skipped++; }
      }
      if (trades.length > 0) await bulkCreateJournalTrades(trades);
      return { imported: trades.length, skipped };
    }),
  getStats: protectedProcedure
    .input(z.object({ accountId: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      const trades = await getJournalTrades(ctx.user.id, input.accountId);
      const closed = trades.filter(t => t.status === "closed");
      const open = trades.filter(t => t.status === "open");
      const wins = closed.filter(t => (t.profitLoss || 0) > 0).length;
      const losses = closed.filter(t => (t.profitLoss || 0) < 0).length;
      const breakeven = closed.filter(t => (t.profitLoss || 0) === 0).length;
      const winRate = closed.length > 0 ? Math.round((wins / closed.length) * 100) : 0;
      const totalPL = closed.reduce((sum, t) => sum + (t.profitLoss || 0), 0) / 100;
      const totalCommission = trades.reduce((sum, t) => sum + (t.commission || 0), 0) / 100;
      const totalSwap = trades.reduce((sum, t) => sum + (t.swap || 0), 0) / 100;
      const winTrades = closed.filter(t => (t.profitLoss || 0) > 0);
      const lossTrades = closed.filter(t => (t.profitLoss || 0) < 0);
      const avgWin = winTrades.length > 0 ? winTrades.reduce((s, t) => s + (t.profitLoss || 0), 0) / winTrades.length / 100 : 0;
      const avgLoss = lossTrades.length > 0 ? Math.abs(lossTrades.reduce((s, t) => s + (t.profitLoss || 0), 0) / lossTrades.length / 100) : 0;
      const profitFactor = avgLoss > 0 ? Math.round((avgWin * wins) / (avgLoss * losses) * 100) / 100 : 0;
      const monthlyMap: Record<string, { pl: number; trades: number; wins: number }> = {};
      for (const t of closed) {
        const month = new Date(t.openTime).toISOString().slice(0, 7);
        if (!monthlyMap[month]) monthlyMap[month] = { pl: 0, trades: 0, wins: 0 };
        monthlyMap[month].pl += (t.profitLoss || 0) / 100;
        monthlyMap[month].trades++;
        if ((t.profitLoss || 0) > 0) monthlyMap[month].wins++;
      }
      const monthly = Object.entries(monthlyMap).sort(([a], [b]) => a.localeCompare(b)).map(([month, data]) => ({ month, ...data }));
      const pairMap: Record<string, { pl: number; trades: number; wins: number }> = {};
      for (const t of closed) {
        if (!pairMap[t.pair]) pairMap[t.pair] = { pl: 0, trades: 0, wins: 0 };
        pairMap[t.pair].pl += (t.profitLoss || 0) / 100;
        pairMap[t.pair].trades++;
        if ((t.profitLoss || 0) > 0) pairMap[t.pair].wins++;
      }
      const byPair = Object.entries(pairMap).sort(([, a], [, b]) => b.trades - a.trades).slice(0, 10).map(([pair, data]) => ({ pair, ...data }));
      return { total: trades.length, closed: closed.length, open: open.length, wins, losses, breakeven, winRate, totalPL, totalCommission, totalSwap, avgWin, avgLoss, profitFactor, monthly, byPair };
    }),
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(async (opts) => {
      const user = opts.ctx.user;
      if (!user) return null;
      // Return user with status info
      return {
        ...user,
        isApproved: user.status === "approved" || user.role === "admin",
      };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  user: router({
    updateTimezone: protectedProcedure
      .input(z.object({ timezone: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.update(users).set({ timezone: input.timezone }).where(eq(users.id, ctx.user.id));
        return { success: true, timezone: input.timezone };
      }),
  }),

  // ─── User Management (Admin) ───
  admin: router({
    listUsers: adminProcedure.query(async () => {
      return getAllUsers();
    }),
    pendingUsers: adminProcedure.query(async () => {
      return getPendingUsers();
    }),
    approveUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        await updateUserStatus(input.userId, "approved");
        return { success: true };
      }),
    rejectUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        await updateUserStatus(input.userId, "rejected");
        return { success: true };
      }),
    updateSubscriptionTier: adminProcedure
      .input(z.object({
        userId: z.number(),
        tier: z.enum(["free", "pro", "team"])
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.update(users).set({ subscriptionTier: input.tier }).where(eq(users.id, input.userId));
        return { success: true, userId: input.userId, newTier: input.tier };
      }),
  }),

  // ─── COT Report ───
  cot: router({
    latest: protectedProcedure.query(async () => {
      return getLatestCotReport();
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getCotReportById(input.id);
      }),
    archive: protectedProcedure.query(async () => {
      return getCotReportArchive();
    }),
    generate: adminProcedure.mutation(async () => {
      // Fetch fresh COT data from CFTC
      const { currencies, others, reportDate } = await fetchLatestCotData();
      const weekLabel = getWeekLabel(reportDate);

      // Create a placeholder report
      const reportId = await createCotReport({
        reportDate,
        weekLabel,
        status: "generating",
        rawCotData: { currencies, others },
      });

      try {
        // Generate LLM analysis
        const analysis = await generateCotAnalysis({ currencies, others, reportDate });

        // Update report with full analysis
        await updateCotReport(reportId, {
          currencyAnalysis: analysis.currencyAnalysis,
          bitcoinAnalysis: analysis.bitcoinAnalysis,
          metalsAnalysis: analysis.metalsAnalysis,
          oilAnalysis: analysis.oilAnalysis,
          indicesAnalysis: analysis.indicesAnalysis,
          institutionalThemes: analysis.institutionalThemes,
          currencyRankings: analysis.currencyRankings,
          strengthScores: analysis.strengthScores,
          highProbabilitySetups: analysis.highProbabilitySetups,
          directionalMatrix: analysis.directionalMatrix,
          tradingBias: analysis.tradingBias,
          status: "complete",
        });

        // Fetch the complete report and generate signals
        const completeReport = await getCotReportById(reportId);
        if (completeReport) {
          const signalsGenerated = await generateSignalsFromCOTReport(completeReport);
          console.log(`[COT] Generated ${signalsGenerated} signals from COT report ${reportId}`);
        }

        return { success: true, reportId };
      } catch (error: any) {
        await updateCotReport(reportId, { status: "error" });
        throw error;
      }
    }),
  }),

  // ─── Market Sentiment ───
  sentiment: router({
    // Always fetch live data first; fall back to DB cache if live fetch fails
    get: protectedProcedure.query(async () => {
      try {
        const live = await fetchMarketSentimentData();
        await upsertMarketSentiment(live);
        return live;
      } catch (e) {
        console.warn("[Sentiment] Live fetch failed, using cached data:", e);
        return getMarketSentiment();
      }
    }),
    refresh: adminProcedure.mutation(async () => {
      const data = await fetchMarketSentimentData();
      await upsertMarketSentiment(data);
      return data;
    }),
  }),

  // ─── Central Bank ───
  centralBank: router({
    // Always fetch live data; fall back to DB cache if live fetch fails
    get: proProcedure.query(async () => {
      try {
        const live = await getCentralBankData();
        for (const bank of live) {
          await upsertCentralBankRate({
            ...bank,
            lastUpdated: new Date(bank.lastUpdated),
          });
        }
        return live;
      } catch (e) {
        console.warn("[CentralBank] Live fetch failed, using cached data:", e);
        return getCentralBankRates();
      }
    }),
    seed: adminProcedure.mutation(async () => {
      const data = await getCentralBankData();
      for (const bank of data) {
        await upsertCentralBankRate({
          ...bank,
          lastUpdated: new Date(bank.lastUpdated),
        });
      }
      return { success: true, count: data.length };
    }),
  }),

  // ─── Fundamentals ───
  fundamentals: router({
    // Always fetch live data; fall back to DB cache if live fetch fails
    get: protectedProcedure.query(async () => {
      try {
        const live = await getFundamentalsData();
        for (const item of live) {
          await upsertFundamentals(item);
        }
        return live;
      } catch (e) {
        console.warn("[Fundamentals] Live fetch failed, using cached data:", e);
        return getFundamentals();
      }
    }),
    seed: adminProcedure.mutation(async () => {
      const data = await getFundamentalsData();
      for (const item of data) {
        await upsertFundamentals(item);
      }
      return { success: true, count: data.length };
    }),
  }),

  // ─── Economic Calendar ───
  economicCalendar: router({
    get: protectedProcedure.query(async () => {
      try {
        return await fetchEconomicCalendar();
      } catch (e) {
        console.warn("[EconomicCalendar] Fetch failed:", e);
        return [];
      }
    }),
  }),

  // ─── Correlation Heatmap ───
  correlation: router({
    get: proProcedure.query(async () => {
      try {
        return await fetchCorrelationData();
      } catch (e) {
        console.warn("[Correlation] Fetch failed:", e);
        return { pairs: [], matrix: [] };
      }
    }),
  }),

  // ─── Signal History / Track Record ───
  signals: router({
    list: proProcedure.query(async ({ ctx }) => {
      const allSignals = await getSignalHistory(200);
      const userTier = ctx.user?.subscriptionTier || 'free';
      return filterSignalsByTier(allSignals, userTier);
    }),
    pending: proProcedure.query(async ({ ctx }) => {
      const allPending = await getPendingSignals();
      const userTier = ctx.user?.subscriptionTier || 'free';
      return getPendingSignalsFiltered(allPending, userTier);
    }),
    stats: proProcedure.query(async ({ ctx }) => {
      const allSignals = await getSignalHistory(200);
      const userTier = ctx.user?.subscriptionTier || 'free';
      return getFilteredSignalStats(allSignals, userTier);
    }),
    create: adminProcedure
      .input(z.object({
        pair: z.string(),
        direction: z.enum(["LONG", "SHORT"]),
        tier: z.enum(["Tier 1", "Tier 2", "Tier 3"]),
        probability: z.number().optional(),
        entryPrice: z.string().optional(),
        targetPrice: z.string().optional(),
        stopLoss: z.string().optional(),
        reasoning: z.string().optional(),
        weekLabel: z.string().optional(),
        sourceReportId: z.number().optional(),
        sourceReportType: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await createSignal(input);
        return { success: true, id };
      }),
    updateOutcome: adminProcedure
      .input(z.object({
        id: z.number(),
        actualOutcome: z.enum(["win", "loss", "breakeven", "pending"]),
        actualClosePrice: z.string().optional(),
        pipsGained: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateSignal(id, { ...data, closedAt: data.actualOutcome !== "pending" ? new Date() : undefined });
        return { success: true };
      }),
  }),

  // ─── Central Banks Institutional Report ───
  cbReport: router({
    latest: proProcedure.query(async () => {
      return getLatestCbReport();
    }),
    getById: proProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getCbReportById(input.id);
      }),
    archive: proProcedure.query(async () => {
      return getCbReportArchive();
    }),
    generate: adminProcedure
      .input(z.object({ month: z.string(), year: z.string() }))
      .mutation(async ({ input }) => {
        const reportMonth = `${input.month} ${input.year}`;
        const reportTitle = `INSTITUTIONAL REPORT CENTRAL BANKS ${input.month.toUpperCase()} ${input.year}`;

        // Create placeholder report
        const reportId = await createCbReport({
          reportMonth,
          reportTitle,
          status: "generating",
        });

        try {
          // Generate LLM analysis
          const analysis = await generateCBInstitutionalReport(input.month, input.year);

          // Update report with full analysis
          await updateCbReport(reportId, {
            banksAnalyzed: analysis.banksAnalyzed,
            summaryTable: analysis.summaryTable,
            currencyRanking: analysis.currencyRanking,
            divergences: analysis.divergences,
            nextMeetingOutlook: analysis.nextMeetingOutlook,
            macroTheme: analysis.macroTheme,
            policyStanceSpectrum: analysis.policyStanceSpectrum,
            policyBlocs: analysis.policyBlocs,
            highestProbTrades: analysis.highestProbTrades,
            tradeSetupTiers: analysis.tradeSetupTiers,
            timeHorizonTable: analysis.timeHorizonTable,
            invalidationFactors: analysis.invalidationFactors,
            marketPositioning: analysis.marketPositioning,
            crossPairRanking: analysis.crossPairRanking,
            topTrade: analysis.topTrade,
            nextMeetingsSchedule: analysis.nextMeetingsSchedule,
            status: "complete",
          });

          // Fetch the complete report and generate signals
          const completeReport = await getCbReportById(reportId);
          if (completeReport) {
            const signalsGenerated = await generateSignalsFromCBReport(completeReport);
            console.log(`[CB] Generated ${signalsGenerated} signals from CB report ${reportId}`);
          }

          return { success: true, reportId };
        } catch (error: any) {
          await updateCbReport(reportId, { status: "error" });
          throw error;
        }
      }),
  }),

  // ─── Academy ───
  academy: router({
    listDocuments: protectedProcedure.query(() => {
      return ACADEMY_DOCUMENTS.map(doc => ({
        slug: doc.slug,
        title: doc.title,
        subtitle: doc.subtitle,
        icon: doc.icon,
        category: doc.category,
        estimatedReadTime: doc.estimatedReadTime,
        sectionCount: doc.sections.length,
      }));
    }),
    getDocument: protectedProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => {
        const doc = ACADEMY_DOCUMENTS.find(d => d.slug === input.slug);
        if (!doc) throw new Error(`Document not found: ${input.slug}`);
        return doc;
      }),
    categories: protectedProcedure.query(() => {
      return ACADEMY_CATEGORIES;
    }),
  }),

  // ─── Pair Report Cards ───
  pairReport: router({
    listLatest: proProcedure.query(async () => {
      return getLatestPairReports();
    }),
    getById: proProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPairReportById(input.id);
      }),
    getLatestForPair: proProcedure
      .input(z.object({ pair: z.string() }))
      .query(async ({ input }) => {
        return getLatestPairReport(input.pair);
      }),
    archiveForPair: proProcedure
      .input(z.object({ pair: z.string() }))
      .query(async ({ input }) => {
        return getPairReportArchive(input.pair);
      }),
    archiveAll: proProcedure.query(async () => {
      return getAllPairReportArchive();
    }),
    allPairs: protectedProcedure.query(() => {
      return ALL_PAIRS;
    }),
    generate: adminProcedure
      .input(z.object({ pair: z.string() }))
      .mutation(async ({ input }) => {
        const pair = input.pair.toUpperCase();
        if (!ALL_PAIRS.includes(pair)) {
          throw new Error(`Invalid pair: ${pair}. Must be one of: ${ALL_PAIRS.join(", ")}`);
        }

        const now = new Date();
        const reportWeek = now.toISOString().split("T")[0];
        const weekLabel = `Week of ${now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;

        const reportId = await createPairReport({
          pair,
          reportWeek,
          weekLabel,
          status: "generating",
        });

        try {
          const analysis = await generatePairReportCard(pair);

          const weeklyScore = analysis.weeklyScorecard.totalScore;
          const monthlyScore = analysis.monthlyScorecard.totalScore;
          const avgScore = (weeklyScore + monthlyScore) / 2;
          const overallBias = avgScore > 0 ? "BULLISH" : avgScore < 0 ? "BEARISH" : "NEUTRAL";

          await updatePairReport(reportId, {
            weeklyFundamentals: analysis.weeklyFundamentals,
            weeklyScorecard: analysis.weeklyScorecard,
            weeklySeasonal: analysis.weeklySeasonal,
            weeklyConclusion: analysis.weeklyConclusion,
            monthlyFundamentals: analysis.monthlyFundamentals,
            monthlyScorecard: analysis.monthlyScorecard,
            monthlySeasonal: analysis.monthlySeasonal,
            monthlyConclusion: analysis.monthlyConclusion,
            overallBias,
            totalScoreWeekly: weeklyScore,
            totalScoreMonthly: monthlyScore,
            status: "complete",
          });

          return { success: true, reportId };
        } catch (error: any) {
          await updatePairReport(reportId, { status: "error" });
          throw error;
        }
      }),
    generateAll: adminProcedure.mutation(async () => {
      const results: Array<{ pair: string; reportId?: number; error?: string }> = [];

      for (const pair of ALL_PAIRS) {
        try {
          const now = new Date();
          const reportWeek = now.toISOString().split("T")[0];
          const weekLabel = `Week of ${now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;

          const reportId = await createPairReport({
            pair,
            reportWeek,
            weekLabel,
            status: "generating",
          });

          const analysis = await generatePairReportCard(pair);

          const weeklyScore = analysis.weeklyScorecard.totalScore;
          const monthlyScore = analysis.monthlyScorecard.totalScore;
          const avgScore = (weeklyScore + monthlyScore) / 2;
          const overallBias = avgScore > 0 ? "BULLISH" : avgScore < 0 ? "BEARISH" : "NEUTRAL";

          await updatePairReport(reportId, {
            weeklyFundamentals: analysis.weeklyFundamentals,
            weeklyScorecard: analysis.weeklyScorecard,
            weeklySeasonal: analysis.weeklySeasonal,
            weeklyConclusion: analysis.weeklyConclusion,
            monthlyFundamentals: analysis.monthlyFundamentals,
            monthlyScorecard: analysis.monthlyScorecard,
            monthlySeasonal: analysis.monthlySeasonal,
            monthlyConclusion: analysis.monthlyConclusion,
            overallBias,
            totalScoreWeekly: weeklyScore,
            totalScoreMonthly: monthlyScore,
            status: "complete",
          });

          results.push({ pair, reportId });
          console.log(`[PairReport] Generated ${pair} (ID: ${reportId})`);
        } catch (error: any) {
          console.error(`[PairReport] Failed to generate ${pair}:`, error.message);
          results.push({ pair, error: error.message });
        }
      }

      await notifyOwner({
        title: "Pair Report Cards Generated",
        content: `Generated ${results.filter(r => r.reportId).length}/${ALL_PAIRS.length} pair report cards. ${results.filter(r => r.error).length} failures.`,
      });

      return { results, total: ALL_PAIRS.length, success: results.filter(r => r.reportId).length };
    }),
  }),
  journal: journalRouter,
});

export type AppRouter = typeof appRouter;
