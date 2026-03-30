/**
 * Scheduler Service - Automated report generation
 * 
 * COT Reports: Generated every Saturday at 6:00 AM UTC (CFTC releases Friday evening)
 * CB Reports: Generated after major central bank meeting cycles (8 times per year)
 * 
 * Uses setInterval-based scheduling since we're running in a single Node.js process.
 * No external cron dependencies needed.
 */

import { notifyOwner } from "../_core/notification";
import { fetchLatestCotData, getWeekLabel } from "./cotFetcher";
import { generateCotAnalysis } from "./cotAnalyzer";
import { generateCBInstitutionalReport } from "./cbAnalyzer";
import {
  createCotReport, updateCotReport, getLatestCotReport,
  createCbReport, updateCbReport, getLatestCbReport,
  createPairReport, updatePairReport, getLatestPairReport,
} from "../db";
import { generatePairReportCard, ALL_PAIRS } from "./pairReportAnalyzer";

// Central bank meeting months (approximate - 8 cycles per year)
// Fed: Jan, Mar, May, Jun, Jul, Sep, Nov, Dec
// ECB: Jan, Mar, Apr, Jun, Jul, Sep, Oct, Dec
// BOE: Feb, Mar, May, Jun, Aug, Sep, Nov, Dec
// BOJ: Jan, Mar, Apr, Jun, Jul, Sep, Oct, Dec
// Key convergence months where multiple banks meet:
const CB_REPORT_MONTHS = [
  { month: "January", day: 28 },
  { month: "March", day: 25 },
  { month: "April", day: 28 },
  { month: "June", day: 25 },
  { month: "July", day: 28 },
  { month: "September", day: 25 },
  { month: "October", day: 28 },
  { month: "December", day: 22 },
];

let cotIntervalId: ReturnType<typeof setInterval> | null = null;
let cbIntervalId: ReturnType<typeof setInterval> | null = null;
let pairIntervalId: ReturnType<typeof setInterval> | null = null;

/**
 * Generate a new COT report automatically
 */
async function autoGenerateCotReport(): Promise<void> {
  console.log("[Scheduler] Starting automated COT report generation...");
  
  try {
    // Check if we already have a report for this week
    const latest = await getLatestCotReport();
    const today = new Date().toISOString().split("T")[0];
    if (latest && latest.reportDate === today) {
      console.log("[Scheduler] COT report already exists for today, skipping.");
      return;
    }

    // Fetch fresh COT data
    const cotData = await fetchLatestCotData();
    const { currencies, others, reportDate } = cotData;
    const weekLabel = getWeekLabel(reportDate);

    // Check if we already have a report for this CFTC report date
    if (latest && latest.reportDate === reportDate) {
      console.log(`[Scheduler] COT report already exists for ${reportDate}, skipping.`);
      return;
    }

    // Create placeholder
    const reportId = await createCotReport({
      reportDate,
      weekLabel,
      status: "generating",
      rawCotData: { currencies, others },
    });

    // Generate LLM analysis
    const analysis = await generateCotAnalysis(cotData);

    // Update report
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

    console.log(`[Scheduler] COT report generated successfully (ID: ${reportId})`);

    // Notify admin
    await notifyOwner({
      title: "New COT Report Generated",
      content: `A new COT Leveraged Funds Report for ${weekLabel} has been automatically generated and is now available on the platform.`,
    });
  } catch (error: any) {
    console.error("[Scheduler] COT report generation failed:", error.message);
    await notifyOwner({
      title: "COT Report Generation Failed",
      content: `Automated COT report generation failed: ${error.message}. Please generate manually from the dashboard.`,
    });
  }
}

/**
 * Check if it's time to generate a CB report this month
 */
function shouldGenerateCbReport(): { should: boolean; month: string } {
  const now = new Date();
  const currentMonth = now.toLocaleString("en-US", { month: "long" });
  const currentDay = now.getDate();

  const schedule = CB_REPORT_MONTHS.find(s => s.month === currentMonth);
  if (!schedule) {
    return { should: false, month: currentMonth };
  }

  // Generate on or after the scheduled day
  if (currentDay >= schedule.day) {
    return { should: true, month: currentMonth };
  }

  return { should: false, month: currentMonth };
}

/**
 * Generate a new CB report automatically
 */
async function autoGenerateCbReport(): Promise<void> {
  const { should, month } = shouldGenerateCbReport();
  if (!should) {
    console.log(`[Scheduler] No CB report scheduled for ${month} yet.`);
    return;
  }

  const year = new Date().getFullYear().toString();
  const reportMonth = `${month} ${year}`;

  console.log(`[Scheduler] Starting automated CB report generation for ${reportMonth}...`);

  try {
    // Check if we already have a report for this month
    const latest = await getLatestCbReport();
    if (latest && latest.reportMonth === reportMonth) {
      console.log(`[Scheduler] CB report already exists for ${reportMonth}, skipping.`);
      return;
    }

    const reportTitle = `INSTITUTIONAL REPORT CENTRAL BANKS ${month.toUpperCase()} ${year}`;

    // Create placeholder
    const reportId = await createCbReport({
      reportMonth,
      reportTitle,
      status: "generating",
    });

    // Generate LLM analysis
    const analysis = await generateCBInstitutionalReport(month, year);

    // Update report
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

    console.log(`[Scheduler] CB report generated successfully (ID: ${reportId})`);

    // Notify admin
    await notifyOwner({
      title: "New CB Institutional Report Generated",
      content: `A new Central Banks Institutional Report for ${reportMonth} has been automatically generated and is now available on the platform.`,
    });
  } catch (error: any) {
    console.error("[Scheduler] CB report generation failed:", error.message);
    await notifyOwner({
      title: "CB Report Generation Failed",
      content: `Automated CB report generation for ${reportMonth} failed: ${error.message}. Please generate manually from the dashboard.`,
    });
  }
}

/**
 * Generate pair report cards for all 26 pairs
 */
async function autoGeneratePairReports(): Promise<void> {
  console.log("[Scheduler] Starting automated pair report card generation for all 26 pairs...");
  
  let successCount = 0;
  let failCount = 0;

  for (const pair of ALL_PAIRS) {
    try {
      const now = new Date();
      const reportWeek = now.toISOString().split("T")[0];

      // Check if we already have a report for this pair this week
      const latest = await getLatestPairReport(pair);
      if (latest && latest.reportWeek === reportWeek) {
        console.log(`[Scheduler] Pair report for ${pair} already exists for ${reportWeek}, skipping.`);
        successCount++;
        continue;
      }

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

      successCount++;
      console.log(`[Scheduler] Pair report for ${pair} generated (ID: ${reportId})`);
    } catch (error: any) {
      failCount++;
      console.error(`[Scheduler] Pair report for ${pair} failed:`, error.message);
    }
  }

  console.log(`[Scheduler] Pair reports complete: ${successCount} success, ${failCount} failed`);

  await notifyOwner({
    title: "Weekly Pair Report Cards Generated",
    content: `Generated ${successCount}/${ALL_PAIRS.length} pair report cards. ${failCount} failures.`,
  });
}

/**
 * Calculate milliseconds until next Saturday 6:00 AM UTC
 */
function msUntilNextSaturday6AM(): number {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0=Sun, 6=Sat
  let daysUntilSat = (6 - dayOfWeek + 7) % 7;
  if (daysUntilSat === 0) {
    // If it's already Saturday, check if we're past 6 AM UTC
    if (now.getUTCHours() >= 6) {
      daysUntilSat = 7; // Next Saturday
    }
  }

  const nextSat = new Date(now);
  nextSat.setUTCDate(now.getUTCDate() + daysUntilSat);
  nextSat.setUTCHours(6, 0, 0, 0);

  return nextSat.getTime() - now.getTime();
}

/**
 * Start all scheduled jobs
 */
export function startScheduler(): void {
  console.log("[Scheduler] Starting automated report scheduler...");

  // ─── COT Report: Every Saturday at 6:00 AM UTC ───
  const msToSaturday = msUntilNextSaturday6AM();
  const hoursToSaturday = (msToSaturday / (1000 * 60 * 60)).toFixed(1);
  console.log(`[Scheduler] Next COT report generation in ${hoursToSaturday} hours`);

  // First run at next Saturday 6 AM, then every 7 days
  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  
  setTimeout(() => {
    autoGenerateCotReport();
    cotIntervalId = setInterval(autoGenerateCotReport, ONE_WEEK_MS);
  }, msToSaturday);

  // ─── CB Report: Check daily at 8:00 AM UTC ───
  // We check daily but only generate when the month/day criteria match
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  
  // Calculate ms until next 8:00 AM UTC
  const now = new Date();
  const next8AM = new Date(now);
  next8AM.setUTCHours(8, 0, 0, 0);
  if (now.getTime() >= next8AM.getTime()) {
    next8AM.setUTCDate(next8AM.getUTCDate() + 1);
  }
  const msTo8AM = next8AM.getTime() - now.getTime();

  setTimeout(() => {
    autoGenerateCbReport();
    cbIntervalId = setInterval(autoGenerateCbReport, ONE_DAY_MS);
  }, msTo8AM);

  // ─── Pair Report Cards: Every Saturday at 7:00 AM UTC (1 hour after COT) ───
  const msToSaturday7AM = msUntilNextSaturday6AM() + (60 * 60 * 1000); // 1 hour after COT
  const hoursToSaturday7AM = (msToSaturday7AM / (1000 * 60 * 60)).toFixed(1);
  console.log(`[Scheduler] Next Pair Report generation in ${hoursToSaturday7AM} hours`);

  setTimeout(() => {
    autoGeneratePairReports();
    pairIntervalId = setInterval(autoGeneratePairReports, ONE_WEEK_MS);
  }, msToSaturday7AM);

  console.log("[Scheduler] Scheduler initialized successfully");
  console.log("[Scheduler] COT Reports: Every Saturday 6:00 AM UTC");
  console.log("[Scheduler] Pair Reports: Every Saturday 7:00 AM UTC");
  console.log("[Scheduler] CB Reports: Checked daily, generated 8x/year after meeting cycles");
}

/**
 * Stop all scheduled jobs
 */
export function stopScheduler(): void {
  if (cotIntervalId) {
    clearInterval(cotIntervalId);
    cotIntervalId = null;
  }
  if (cbIntervalId) {
    clearInterval(cbIntervalId);
    cbIntervalId = null;
  }
  if (pairIntervalId) {
    clearInterval(pairIntervalId);
    pairIntervalId = null;
  }
  console.log("[Scheduler] All scheduled jobs stopped");
}
