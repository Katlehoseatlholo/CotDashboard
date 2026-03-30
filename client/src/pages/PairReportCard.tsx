import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardLayoutSkeleton } from "@/components/DashboardLayoutSkeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, TrendingUp, TrendingDown, Minus, RefreshCw, Calendar,
  BarChart3, Target, Leaf, FileText, ChevronDown, ChevronUp
} from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

const CURRENCY_COUNTRY: Record<string, string> = {
  EUR: "Eurozone", USD: "United States", GBP: "United Kingdom", JPY: "Japan",
  AUD: "Australia", CAD: "Canada", CHF: "Switzerland", NZD: "New Zealand",
};

function splitPair(pair: string) {
  return { base: pair.slice(0, 3), quote: pair.slice(3, 6) };
}

function ScoreDisplay({ score, size = "sm" }: { score: number; size?: "sm" | "lg" }) {
  const color = score > 0 ? "text-long" : score < 0 ? "text-short" : "text-muted-foreground";
  const icon = score > 0 ? <TrendingUp className="inline w-4 h-4" /> : score < 0 ? <TrendingDown className="inline w-4 h-4" /> : <Minus className="inline w-4 h-4" />;
  const sizeClass = size === "lg" ? "text-2xl font-bold" : "text-base font-semibold";
  return <span className={`${color} ${sizeClass}`}>{icon} {score > 0 ? "+" : ""}{score}</span>;
}

function BiasTag({ bias }: { bias: string }) {
  const variant = bias === "BULLISH" ? "default" : bias === "BEARISH" ? "destructive" : "secondary";
  const bgClass = bias === "BULLISH" ? "bg-long/20 text-long border-long/30" : bias === "BEARISH" ? "bg-short/20 text-short border-short/30" : "bg-muted text-muted-foreground";
  return <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${bgClass}`}>{bias}</span>;
}

function FundamentalsTable({ data, pair }: { data: any; pair: string }) {
  const { base, quote } = splitPair(pair);
  const baseCountry = CURRENCY_COUNTRY[base] || base;
  const quoteCountry = CURRENCY_COUNTRY[quote] || quote;

  return (
    <div>
      <p className="text-sm text-foreground/80 leading-relaxed mb-4">{data.intro}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Metric</th>
              <th className="text-left py-3 px-4 font-semibold text-primary">{base} ({baseCountry})</th>
              <th className="text-left py-3 px-4 font-semibold text-chart-5">{quote} ({quoteCountry})</th>
              <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Edge</th>
            </tr>
          </thead>
          <tbody>
            {data.table?.map((row: any, i: number) => (
              <tr key={i} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                <td className="py-3 px-4 font-medium text-foreground">{row.metric}</td>
                <td className="py-3 px-4 text-foreground/80">{row.baseValue}</td>
                <td className="py-3 px-4 text-foreground/80">{row.quoteValue}</td>
                <td className="py-3 px-4 text-center">
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    row.edge?.includes(baseCountry) || row.edge?.includes(base) ? "bg-long/20 text-long" :
                    row.edge?.includes(quoteCountry) || row.edge?.includes(quote) ? "bg-short/20 text-short" :
                    "bg-muted text-muted-foreground"
                  }`}>{row.edge}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ScorecardTable({ data, pair }: { data: any; pair: string }) {
  const { base } = splitPair(pair);

  return (
    <div>
      <p className="text-sm text-foreground/80 leading-relaxed mb-4">{data.intro}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Factor</th>
              <th className="text-center py-3 px-4 font-semibold text-muted-foreground w-20">Score</th>
              <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Rationale</th>
            </tr>
          </thead>
          <tbody>
            {data.factors?.map((factor: any, i: number) => (
              <tr key={i} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                <td className="py-3 px-4 font-medium text-foreground">{factor.factor}</td>
                <td className="py-3 px-4 text-center">
                  <ScoreDisplay score={factor.score} />
                </td>
                <td className="py-3 px-4 text-foreground/80 text-xs leading-relaxed">{factor.rationale}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-primary/50 bg-accent/20">
              <td className="py-3 px-4 font-bold text-foreground">TOTAL SCORE</td>
              <td className="py-3 px-4 text-center">
                <ScoreDisplay score={data.totalScore} size="lg" />
              </td>
              <td className="py-3 px-4 font-semibold text-foreground/90">{data.totalInterpretation}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function TimeframeSection({ label, fundamentals, scorecard, seasonal, conclusion, pair }: {
  label: string; fundamentals: any; scorecard: any; seasonal: any; conclusion: any; pair: string;
}) {
  const { base, quote } = splitPair(pair);
  const baseCountry = CURRENCY_COUNTRY[base] || base;
  const quoteCountry = CURRENCY_COUNTRY[quote] || quote;
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    fundamentals: true, scorecard: true, seasonal: true, conclusion: true,
  });

  const toggle = (key: string) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const sections = [
    {
      key: "fundamentals",
      icon: <BarChart3 className="w-5 h-5 text-primary" />,
      title: `${label} Comparison of ${base} (${baseCountry}) and ${quote} (${quoteCountry}) Fundamentals`,
      content: fundamentals ? <FundamentalsTable data={fundamentals} pair={pair} /> : <p className="text-muted-foreground">No data available</p>,
    },
    {
      key: "scorecard",
      icon: <Target className="w-5 h-5 text-chart-4" />,
      title: `${label} Currency Strength Meter Scorecard`,
      content: scorecard ? <ScorecardTable data={scorecard} pair={pair} /> : <p className="text-muted-foreground">No data available</p>,
    },
    {
      key: "seasonal",
      icon: <Leaf className="w-5 h-5 text-long" />,
      title: `${label} Seasonal Tendency`,
      content: seasonal ? <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{seasonal.analysis}</p> : <p className="text-muted-foreground">No data available</p>,
    },
    {
      key: "conclusion",
      icon: <FileText className="w-5 h-5 text-chart-5" />,
      title: `${label} Conclusion`,
      content: conclusion ? <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{conclusion.text}</p> : <p className="text-muted-foreground">No data available</p>,
    },
  ];

  return (
    <div className="space-y-4">
      {sections.map(section => (
        <Card key={section.key} className="bg-card border-border/50">
          <button
            className="w-full text-left"
            onClick={() => toggle(section.key)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  {section.icon}
                  {section.title}
                </span>
                {expandedSections[section.key] ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </CardTitle>
            </CardHeader>
          </button>
          {expandedSections[section.key] && (
            <CardContent>{section.content}</CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}

export default function PairReportCard() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams<{ pair?: string; id?: string }>();
  const [, navigate] = useLocation();

  const pair = params.pair?.toUpperCase() || "";
  const reportId = params.id ? parseInt(params.id) : undefined;

  // Fetch report by ID or latest for pair
  const { data: reportById, isLoading: loadingById } = trpc.pairReport.getById.useQuery(
    { id: reportId! },
    { enabled: !!reportId }
  );
  const { data: reportByPair, isLoading: loadingByPair } = trpc.pairReport.getLatestForPair.useQuery(
    { pair },
    { enabled: !!pair && !reportId }
  );
  const { data: archive } = trpc.pairReport.archiveForPair.useQuery(
    { pair },
    { enabled: !!pair }
  );

  const report = reportById || reportByPair;
  const isLoading = loadingById || loadingByPair;

  const generateMutation = trpc.pairReport.generate.useMutation({
    onSuccess: () => {
      toast.success(`Report card for ${pair} generated successfully`);
      window.location.reload();
    },
    onError: (err) => toast.error(err.message),
  });

  if (authLoading) return <DashboardLayoutSkeleton />;
  if (!user) return null;

  const { base, quote } = pair ? splitPair(pair) : { base: "", quote: "" };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/pair-reports")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {base}/{quote} <span className="text-muted-foreground font-normal">Report Card</span>
              </h1>
              {report && (
                <p className="text-sm text-muted-foreground mt-1">
                  <Calendar className="inline w-3.5 h-3.5 mr-1" />
                  {report.weekLabel}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {report && <BiasTag bias={report.overallBias || "NEUTRAL"} />}
            {user.role === "admin" && (
              <Button
                size="sm"
                onClick={() => generateMutation.mutate({ pair })}
                disabled={generateMutation.isPending}
              >
                <RefreshCw className={`w-4 h-4 mr-1.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                {generateMutation.isPending ? "Generating..." : "Regenerate"}
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading report card...</span>
          </div>
        ) : !report ? (
          <Card className="bg-card border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FileText className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Report Available</h3>
              <p className="text-muted-foreground text-sm mb-4">No report card has been generated for {pair} yet.</p>
              {user.role === "admin" && (
                <Button onClick={() => generateMutation.mutate({ pair })} disabled={generateMutation.isPending}>
                  <RefreshCw className={`w-4 h-4 mr-1.5 ${generateMutation.isPending ? "animate-spin" : ""}`} />
                  Generate Report Card
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Score Summary Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-card border-border/50">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Weekly Score</p>
                  <ScoreDisplay score={report.totalScoreWeekly || 0} size="lg" />
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Monthly Score</p>
                  <ScoreDisplay score={report.totalScoreMonthly || 0} size="lg" />
                </CardContent>
              </Card>
              <Card className="bg-card border-border/50">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Overall Bias</p>
                  <div className="mt-1"><BiasTag bias={report.overallBias || "NEUTRAL"} /></div>
                </CardContent>
              </Card>
            </div>

            {/* Main Report Content */}
            <Tabs defaultValue="weekly" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
                <TabsTrigger value="weekly" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  Weekly Analysis
                </TabsTrigger>
                <TabsTrigger value="monthly" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  Monthly Analysis
                </TabsTrigger>
              </TabsList>
              <TabsContent value="weekly" className="mt-4">
                <TimeframeSection
                  label="Weekly"
                  fundamentals={report.weeklyFundamentals}
                  scorecard={report.weeklyScorecard}
                  seasonal={report.weeklySeasonal}
                  conclusion={report.weeklyConclusion}
                  pair={pair}
                />
              </TabsContent>
              <TabsContent value="monthly" className="mt-4">
                <TimeframeSection
                  label="Monthly"
                  fundamentals={report.monthlyFundamentals}
                  scorecard={report.monthlyScorecard}
                  seasonal={report.monthlySeasonal}
                  conclusion={report.monthlyConclusion}
                  pair={pair}
                />
              </TabsContent>
            </Tabs>

            {/* Archive */}
            {archive && archive.length > 1 && (
              <Card className="bg-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Previous Reports for {pair}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {archive.filter(a => a.id !== report.id).map(a => (
                      <button
                        key={a.id}
                        onClick={() => navigate(`/pair-report/${pair}/${a.id}`)}
                        className="w-full flex items-center justify-between p-3 rounded-lg bg-accent/20 hover:bg-accent/40 transition-colors text-left"
                      >
                        <div>
                          <span className="text-sm font-medium">{a.weekLabel}</span>
                          <span className="text-xs text-muted-foreground ml-2">{a.reportWeek}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BiasTag bias={a.overallBias || "NEUTRAL"} />
                          <span className="text-xs text-muted-foreground">
                            W: {a.totalScoreWeekly ?? "?"} | M: {a.totalScoreMonthly ?? "?"}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
