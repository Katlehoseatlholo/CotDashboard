import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, bigint, boolean } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  subscriptionTier: mysqlEnum("subscriptionTier", ["free", "pro", "team"]).default("free").notNull(),
  timezone: varchar("timezone", { length: 50 }).default("UTC").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const cotReports = mysqlTable("cot_reports", {
  id: int("id").autoincrement().primaryKey(),
  reportDate: varchar("reportDate", { length: 20 }).notNull(),
  weekLabel: varchar("weekLabel", { length: 100 }).notNull(),
  currencyAnalysis: json("currencyAnalysis"),
  bitcoinAnalysis: json("bitcoinAnalysis"),
  metalsAnalysis: json("metalsAnalysis"),
  oilAnalysis: json("oilAnalysis"),
  indicesAnalysis: json("indicesAnalysis"),
  institutionalThemes: json("institutionalThemes"),
  currencyRankings: json("currencyRankings"),
  strengthScores: json("strengthScores"),
  highProbabilitySetups: json("highProbabilitySetups"),
  directionalMatrix: json("directionalMatrix"),
  tradingBias: json("tradingBias"),
  rawCotData: json("rawCotData"),
  status: mysqlEnum("reportStatus", ["generating", "complete", "error"]).default("generating").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CotReport = typeof cotReports.$inferSelect;
export type InsertCotReport = typeof cotReports.$inferInsert;

export const marketSentiment = mysqlTable("market_sentiment", {
  id: int("id").autoincrement().primaryKey(),
  vix: varchar("vix", { length: 20 }),
  usdIndex: varchar("usdIndex", { length: 20 }),
  sp500: varchar("sp500", { length: 20 }),
  riskAppetite: mysqlEnum("riskAppetite", ["risk-on", "risk-off", "neutral"]).default("neutral"),
  keyIndicators: json("keyIndicators"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MarketSentiment = typeof marketSentiment.$inferSelect;

export const centralBankRates = mysqlTable("central_bank_rates", {
  id: int("id").autoincrement().primaryKey(),
  bank: varchar("bank", { length: 10 }).notNull(),
  currency: varchar("currency", { length: 5 }).notNull(),
  currentRate: varchar("currentRate", { length: 20 }),
  stance: varchar("stance", { length: 200 }),
  nextMeeting: varchar("nextMeeting", { length: 50 }),
  rateProbabilities: json("rateProbabilities"),
  lastChange: varchar("lastChange", { length: 100 }),
  lastUpdated: timestamp("lastUpdated").defaultNow().notNull(),
  dataSource: varchar("dataSource", { length: 100 }).default("Curated").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CentralBankRate = typeof centralBankRates.$inferSelect;

export const fundamentalsData = mysqlTable("fundamentals_data", {
  id: int("id").autoincrement().primaryKey(),
  currency: varchar("currency", { length: 5 }).notNull(),
  tradeBalance: varchar("tradeBalance", { length: 50 }),
  currentAccount: varchar("currentAccount", { length: 50 }),
  debtToGdp: varchar("debtToGdp", { length: 20 }),
  gdpGrowth: varchar("gdpGrowth", { length: 20 }),
  inflation: varchar("inflation", { length: 20 }),
  employmentRate: varchar("employmentRate", { length: 20 }),
  fdiScore: varchar("fdiScore", { length: 20 }),
  overallScore: int("overallScore"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FundamentalsData = typeof fundamentalsData.$inferSelect;

export const cbReports = mysqlTable("cb_reports", {
  id: int("id").autoincrement().primaryKey(),
  reportMonth: varchar("reportMonth", { length: 30 }).notNull(),
  reportTitle: varchar("reportTitle", { length: 200 }).notNull(),
  banksAnalyzed: json("banksAnalyzed"),
  summaryTable: json("summaryTable"),
  currencyRanking: json("currencyRanking"),
  divergences: json("divergences"),
  nextMeetingOutlook: json("nextMeetingOutlook"),
  macroTheme: json("macroTheme"),
  policyStanceSpectrum: json("policyStanceSpectrum"),
  policyBlocs: json("policyBlocs"),
  highestProbTrades: json("highestProbTrades"),
  tradeSetupTiers: json("tradeSetupTiers"),
  timeHorizonTable: json("timeHorizonTable"),
  invalidationFactors: json("invalidationFactors"),
  marketPositioning: json("marketPositioning"),
  crossPairRanking: json("crossPairRanking"),
  topTrade: json("topTrade"),
  nextMeetingsSchedule: json("nextMeetingsSchedule"),
  status: mysqlEnum("cbReportStatus", ["generating", "complete", "error"]).default("generating").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CbReport = typeof cbReports.$inferSelect;
export type InsertCbReport = typeof cbReports.$inferInsert;

export const pairReports = mysqlTable("pair_reports", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  reportWeek: varchar("reportWeek", { length: 20 }).notNull(),
  weekLabel: varchar("weekLabel", { length: 100 }).notNull(),
  weeklyFundamentals: json("weeklyFundamentals"),
  weeklyScorecard: json("weeklyScorecard"),
  weeklySeasonal: json("weeklySeasonal"),
  weeklyConclusion: json("weeklyConclusion"),
  monthlyFundamentals: json("monthlyFundamentals"),
  monthlyScorecard: json("monthlyScorecard"),
  monthlySeasonal: json("monthlySeasonal"),
  monthlyConclusion: json("monthlyConclusion"),
  overallBias: varchar("overallBias", { length: 20 }),
  totalScoreWeekly: int("totalScoreWeekly"),
  totalScoreMonthly: int("totalScoreMonthly"),
  status: mysqlEnum("pairReportStatus", ["generating", "complete", "error"]).default("generating").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PairReport = typeof pairReports.$inferSelect;
export type InsertPairReport = typeof pairReports.$inferInsert;

// ─── Signal History (Track Record / Backtesting) ───
export const signalHistory = mysqlTable("signal_history", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  direction: mysqlEnum("direction", ["LONG", "SHORT"]).notNull(),
  tier: mysqlEnum("tier", ["Tier 1", "Tier 2", "Tier 3"]).notNull(),
  probability: int("probability"),
  entryPrice: varchar("entryPrice", { length: 20 }),
  targetPrice: varchar("targetPrice", { length: 20 }),
  stopLoss: varchar("stopLoss", { length: 20 }),
  actualOutcome: mysqlEnum("actualOutcome", ["win", "loss", "breakeven", "pending"]).default("pending").notNull(),
  actualClosePrice: varchar("actualClosePrice", { length: 20 }),
  pipsGained: int("pipsGained"),
  sourceReportId: int("sourceReportId"),
  sourceReportType: varchar("sourceReportType", { length: 20 }),
  reasoning: text("reasoning"),
  weekLabel: varchar("weekLabel", { length: 100 }),
  openedAt: timestamp("openedAt").defaultNow().notNull(),
  closedAt: timestamp("closedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SignalHistory = typeof signalHistory.$inferSelect;
export type InsertSignalHistory = typeof signalHistory.$inferInsert;

// ─── Trading Journal ───
export const tradingAccounts = mysqlTable("trading_accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  broker: varchar("broker", { length: 100 }),
  accountNumber: varchar("accountNumber", { length: 50 }),
  currency: varchar("currency", { length: 5 }).default("USD").notNull(),
  initialBalance: bigint("initialBalance", { mode: "number" }).default(0).notNull(), // stored in cents
  currentBalance: bigint("currentBalance", { mode: "number" }).default(0).notNull(), // stored in cents
  platform: mysqlEnum("platform", ["MT4", "MT5", "cTrader", "TradingView", "Manual"]).default("Manual").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TradingAccount = typeof tradingAccounts.$inferSelect;
export type InsertTradingAccount = typeof tradingAccounts.$inferInsert;

export const journalTrades = mysqlTable("journal_trades", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  accountId: int("accountId").notNull(),
  // Trade details
  pair: varchar("pair", { length: 10 }).notNull(),
  direction: mysqlEnum("tradeDirection", ["BUY", "SELL"]).notNull(),
  lotSize: varchar("lotSize", { length: 20 }).notNull(),
  entryPrice: varchar("entryPrice", { length: 20 }).notNull(),
  exitPrice: varchar("exitPrice", { length: 20 }),
  stopLoss: varchar("stopLoss", { length: 20 }),
  takeProfit: varchar("takeProfit", { length: 20 }),
  // Timing
  openTime: timestamp("openTime").notNull(),
  closeTime: timestamp("closeTime"),
  // Results
  profitLoss: bigint("profitLoss", { mode: "number" }), // in cents
  pips: varchar("pips", { length: 20 }),
  commission: bigint("commission", { mode: "number" }).default(0), // in cents
  swap: bigint("swap", { mode: "number" }).default(0), // in cents
  // Risk
  riskAmount: bigint("riskAmount", { mode: "number" }), // in cents
  riskPercent: varchar("riskPercent", { length: 10 }),
  riskRewardRatio: varchar("riskRewardRatio", { length: 20 }),
  // Metadata
  status: mysqlEnum("tradeStatus", ["open", "closed", "cancelled"]).default("open").notNull(),
  strategy: varchar("strategy", { length: 100 }),
  setup: varchar("setup", { length: 100 }),
  notes: text("notes"),
  tags: json("tags"),
  screenshot: varchar("screenshot", { length: 500 }), // S3 URL
  // MT4/MT5 import fields
  mt4TicketId: varchar("mt4TicketId", { length: 50 }),
  importSource: varchar("importSource", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JournalTrade = typeof journalTrades.$inferSelect;
export type InsertJournalTrade = typeof journalTrades.$inferInsert;
