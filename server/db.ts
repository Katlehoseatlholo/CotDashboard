import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, cotReports, marketSentiment, centralBankRates, fundamentalsData, cbReports, pairReports, signalHistory, tradingAccounts, journalTrades } from "../drizzle/schema";
import type { InsertCotReport, InsertCbReport, InsertPairReport, InsertSignalHistory, InsertTradingAccount, InsertJournalTrade } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── User Queries ───
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.openId === ENV.ownerOpenId) {
      // Owner is ALWAYS admin + approved, no matter what
      values.role = 'admin';
      updateSet.role = 'admin';
      values.status = 'approved';
      updateSet.status = 'approved';
    } else if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    }

    if (!values.lastSignedIn) { values.lastSignedIn = new Date(); }
    if (Object.keys(updateSet).length === 0) { updateSet.lastSignedIn = new Date(); }

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getPendingUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).where(eq(users.status, "pending")).orderBy(desc(users.createdAt));
}

export async function updateUserStatus(userId: number, status: "approved" | "rejected") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ status }).where(eq(users.id, userId));
}

// ─── COT Report Queries ───
export async function createCotReport(data: InsertCotReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(cotReports).values(data);
  return result[0].insertId;
}

export async function updateCotReport(id: number, data: Partial<InsertCotReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(cotReports).set(data).where(eq(cotReports.id, id));
}

export async function getLatestCotReport() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(cotReports).where(eq(cotReports.status, "complete")).orderBy(desc(cotReports.createdAt)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCotReportById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(cotReports).where(eq(cotReports.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCotReportArchive() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: cotReports.id,
    reportDate: cotReports.reportDate,
    weekLabel: cotReports.weekLabel,
    status: cotReports.status,
    createdAt: cotReports.createdAt,
  }).from(cotReports).orderBy(desc(cotReports.createdAt)).limit(52);
}

// ─── Market Sentiment Queries ───
export async function upsertMarketSentiment(data: {
  vix?: string; usdIndex?: string; sp500?: string;
  riskAppetite?: "risk-on" | "risk-off" | "neutral";
  keyIndicators?: unknown;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(marketSentiment).limit(1);
  if (existing.length > 0) {
    await db.update(marketSentiment).set(data).where(eq(marketSentiment.id, existing[0].id));
  } else {
    await db.insert(marketSentiment).values(data as any);
  }
}

export async function getMarketSentiment() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(marketSentiment).limit(1);
  return result.length > 0 ? result[0] : null;
}

// ─── Central Bank Queries ───
export async function upsertCentralBankRate(data: {
  bank: string; currency: string; currentRate?: string;
  stance?: string; nextMeeting?: string; rateProbabilities?: unknown; lastChange?: string;
  lastUpdated?: Date; dataSource?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(centralBankRates).where(eq(centralBankRates.bank, data.bank)).limit(1);
  const upsertData = {
    ...data,
    lastUpdated: data.lastUpdated || new Date(),
    dataSource: data.dataSource || 'Curated',
  };
  if (existing.length > 0) {
    await db.update(centralBankRates).set(upsertData).where(eq(centralBankRates.id, existing[0].id));
  } else {
    await db.insert(centralBankRates).values(upsertData as any);
  }
}

export async function getCentralBankRates() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(centralBankRates);
}

// ─── Fundamentals Queries ───
export async function upsertFundamentals(data: {
  currency: string; tradeBalance?: string; currentAccount?: string;
  debtToGdp?: string; gdpGrowth?: string; inflation?: string;
  employmentRate?: string; fdiScore?: string; overallScore?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(fundamentalsData).where(eq(fundamentalsData.currency, data.currency)).limit(1);
  if (existing.length > 0) {
    await db.update(fundamentalsData).set(data).where(eq(fundamentalsData.id, existing[0].id));
  } else {
    await db.insert(fundamentalsData).values(data as any);
  }
}

export async function getFundamentals() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fundamentalsData);
}

// ─── CB Institutional Report Queries ───
export async function createCbReport(data: InsertCbReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(cbReports).values(data);
  return result[0].insertId;
}

export async function updateCbReport(id: number, data: Partial<InsertCbReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(cbReports).set(data).where(eq(cbReports.id, id));
}

export async function getLatestCbReport() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(cbReports).where(eq(cbReports.status, "complete")).orderBy(desc(cbReports.createdAt)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCbReportById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(cbReports).where(eq(cbReports.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCbReportArchive() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: cbReports.id,
    reportMonth: cbReports.reportMonth,
    reportTitle: cbReports.reportTitle,
    status: cbReports.status,
    createdAt: cbReports.createdAt,
  }).from(cbReports).orderBy(desc(cbReports.createdAt)).limit(24);
}

// ─── Pair Report Card Queries ───
export async function createPairReport(data: InsertPairReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(pairReports).values(data);
  return result[0].insertId;
}

export async function updatePairReport(id: number, data: Partial<InsertPairReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(pairReports).set(data).where(eq(pairReports.id, id));
}

export async function getLatestPairReport(pair: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(pairReports)
    .where(and(eq(pairReports.pair, pair), eq(pairReports.status, "complete")))
    .orderBy(desc(pairReports.createdAt)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getPairReportById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(pairReports).where(eq(pairReports.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getLatestPairReports() {
  const db = await getDb();
  if (!db) return [];
  // Get the latest report for each pair using a subquery approach
  const allReports = await db.select().from(pairReports)
    .where(eq(pairReports.status, "complete"))
    .orderBy(desc(pairReports.createdAt));
  // Deduplicate: keep only the latest per pair
  const seen = new Set<string>();
  const latest: typeof allReports = [];
  for (const r of allReports) {
    if (!seen.has(r.pair)) {
      seen.add(r.pair);
      latest.push(r);
    }
  }
  return latest;
}

export async function getPairReportArchive(pair: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: pairReports.id,
    pair: pairReports.pair,
    reportWeek: pairReports.reportWeek,
    weekLabel: pairReports.weekLabel,
    overallBias: pairReports.overallBias,
    totalScoreWeekly: pairReports.totalScoreWeekly,
    totalScoreMonthly: pairReports.totalScoreMonthly,
    status: pairReports.status,
    createdAt: pairReports.createdAt,
  }).from(pairReports)
    .where(eq(pairReports.pair, pair))
    .orderBy(desc(pairReports.createdAt)).limit(52);
}

export async function getAllPairReportArchive() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: pairReports.id,
    pair: pairReports.pair,
    reportWeek: pairReports.reportWeek,
    weekLabel: pairReports.weekLabel,
    overallBias: pairReports.overallBias,
    totalScoreWeekly: pairReports.totalScoreWeekly,
    totalScoreMonthly: pairReports.totalScoreMonthly,
    status: pairReports.status,
    createdAt: pairReports.createdAt,
  }).from(pairReports)
    .orderBy(desc(pairReports.createdAt)).limit(260);
}

// ─── Signal History Queries ───
export async function createSignal(data: InsertSignalHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(signalHistory).values(data);
  return result[0].insertId;
}

export async function updateSignal(id: number, data: Partial<InsertSignalHistory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(signalHistory).set(data).where(eq(signalHistory.id, id));
}

export async function getSignalHistory(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(signalHistory).orderBy(desc(signalHistory.createdAt)).limit(limit);
}

export async function getPendingSignals() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(signalHistory).where(eq(signalHistory.actualOutcome, "pending")).orderBy(desc(signalHistory.createdAt));
}

export async function getSignalStats() {
  const db = await getDb();
  if (!db) return { total: 0, wins: 0, losses: 0, breakeven: 0, pending: 0, winRate: 0, avgPips: 0 };
  const all = await db.select().from(signalHistory);
  const wins = all.filter(s => s.actualOutcome === "win").length;
  const losses = all.filter(s => s.actualOutcome === "loss").length;
  const breakeven = all.filter(s => s.actualOutcome === "breakeven").length;
  const pending = all.filter(s => s.actualOutcome === "pending").length;
  const closed = wins + losses + breakeven;
  const winRate = closed > 0 ? Math.round((wins / closed) * 100) : 0;
  const closedWithPips = all.filter(s => s.pipsGained != null && s.actualOutcome !== "pending");
  const avgPips = closedWithPips.length > 0 ? Math.round(closedWithPips.reduce((sum, s) => sum + (s.pipsGained || 0), 0) / closedWithPips.length) : 0;
  return { total: all.length, wins, losses, breakeven, pending, winRate, avgPips };
}

// ─── Trading Journal Queries ───
export async function createTradingAccount(data: InsertTradingAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tradingAccounts).values(data);
  return result[0].insertId;
}

export async function getTradingAccounts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tradingAccounts)
    .where(eq(tradingAccounts.userId, userId))
    .orderBy(desc(tradingAccounts.createdAt));
}

export async function updateTradingAccount(id: number, userId: number, data: Partial<InsertTradingAccount>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tradingAccounts).set(data)
    .where(and(eq(tradingAccounts.id, id), eq(tradingAccounts.userId, userId)));
}

export async function deleteTradingAccount(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tradingAccounts)
    .where(and(eq(tradingAccounts.id, id), eq(tradingAccounts.userId, userId)));
}

export async function createJournalTrade(data: InsertJournalTrade) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(journalTrades).values(data);
  return result[0].insertId;
}

export async function getJournalTrades(userId: number, accountId?: number, limit = 500) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(journalTrades.userId, userId)];
  if (accountId) conditions.push(eq(journalTrades.accountId, accountId));
  return db.select().from(journalTrades)
    .where(and(...conditions))
    .orderBy(desc(journalTrades.openTime))
    .limit(limit);
}

export async function updateJournalTrade(id: number, userId: number, data: Partial<InsertJournalTrade>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(journalTrades).set(data)
    .where(and(eq(journalTrades.id, id), eq(journalTrades.userId, userId)));
}

export async function deleteJournalTrade(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(journalTrades)
    .where(and(eq(journalTrades.id, id), eq(journalTrades.userId, userId)));
}

export async function bulkCreateJournalTrades(trades: InsertJournalTrade[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (trades.length === 0) return 0;
  await db.insert(journalTrades).values(trades).onDuplicateKeyUpdate({
    set: { updatedAt: new Date() },
  });
  return trades.length;
}
