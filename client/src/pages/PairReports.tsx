import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardLayoutSkeleton } from "@/components/DashboardLayoutSkeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  TrendingUp, TrendingDown, Minus, RefreshCw, FileText,
  Search, ArrowRight, LayoutGrid, List
} from "lucide-react";
import { useLocation } from "wouter";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const PAIR_CATEGORIES: Record<string, string[]> = {
  "USD Majors": ["EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDCAD", "USDCHF", "USDJPY"],
  "EUR Crosses": ["EURGBP", "EURAUD", "EURCAD", "EURCHF", "EURJPY", "EURNZD"],
  "GBP Crosses": ["GBPJPY", "GBPCAD", "GBPAUD", "GBPCHF", "GBPNZD"],
  "AUD Crosses": ["AUDJPY", "AUDCAD", "AUDCHF", "AUDNZD"],
  "CAD Crosses": ["CADJPY", "CADCHF"],
  "NZD Crosses": ["NZDJPY", "NZDCHF"],
};

const ALL_PAIRS = Object.values(PAIR_CATEGORIES).flat();

function BiasTag({ bias }: { bias: string }) {
  const bgClass = bias === "BULLISH" ? "bg-long/20 text-long border-long/30" : bias === "BEARISH" ? "bg-short/20 text-short border-short/30" : "bg-muted text-muted-foreground border-border";
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${bgClass}`}>{bias}</span>;
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null || score === undefined) return <span className="text-xs text-muted-foreground">--</span>;
  const color = score > 0 ? "text-long" : score < 0 ? "text-short" : "text-muted-foreground";
  return <span className={`text-sm font-bold ${color}`}>{score > 0 ? "+" : ""}{score}</span>;
}

export default function PairReports() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const { data: latestReports, isLoading } = trpc.pairReport.listLatest.useQuery();

  const generateAllMutation = trpc.pairReport.generateAll.useMutation({
    onSuccess: (data) => {
      toast.success(`Generated ${data.success}/${data.total} pair report cards`);
      window.location.reload();
    },
    onError: (err) => toast.error(err.message),
  });

  const reportMap = useMemo(() => {
    const map: Record<string, any> = {};
    if (latestReports) {
      for (const r of latestReports) {
        map[r.pair] = r;
      }
    }
    return map;
  }, [latestReports]);

  const filteredPairs = useMemo(() => {
    let pairs = activeCategory === "All" ? ALL_PAIRS : PAIR_CATEGORIES[activeCategory] || [];
    if (search) {
      const q = search.toUpperCase();
      pairs = pairs.filter(p => p.includes(q));
    }
    return pairs;
  }, [activeCategory, search]);

  if (authLoading) return <DashboardLayoutSkeleton />;
  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Pair Report Cards</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Weekly institutional analysis for all 26 currency pairs
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user.role === "admin" && (
              <Button
                onClick={() => generateAllMutation.mutate()}
                disabled={generateAllMutation.isPending}
                size="sm"
              >
                <RefreshCw className={`w-4 h-4 mr-1.5 ${generateAllMutation.isPending ? "animate-spin" : ""}`} />
                {generateAllMutation.isPending ? "Generating All..." : "Generate All 26"}
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search pairs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-secondary/50"
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {["All", ...Object.keys(PAIR_CATEGORIES)].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/50 text-muted-foreground hover:bg-accent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 border border-border rounded-lg p-0.5">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded ${view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-1.5 rounded ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="bg-card border-border/50">
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-muted-foreground">Total Pairs</p>
              <p className="text-xl font-bold">{ALL_PAIRS.length}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-muted-foreground">Reports Generated</p>
              <p className="text-xl font-bold text-primary">{Object.keys(reportMap).length}</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-long">Bullish</p>
              <p className="text-xl font-bold text-long">
                {Object.values(reportMap).filter((r: any) => r.overallBias === "BULLISH").length}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-short">Bearish</p>
              <p className="text-xl font-bold text-short">
                {Object.values(reportMap).filter((r: any) => r.overallBias === "BEARISH").length}
              </p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading pair reports...</span>
          </div>
        ) : view === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPairs.map(pair => {
              const report = reportMap[pair];
              const base = pair.slice(0, 3);
              const quote = pair.slice(3, 6);

              return (
                <Card
                  key={pair}
                  className="bg-card border-border/50 hover:border-primary/50 transition-all cursor-pointer group"
                  onClick={() => navigate(`/pair-report/${pair}`)}
                >
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-lg font-bold">{base}<span className="text-muted-foreground">/</span>{quote}</span>
                      {report ? <BiasTag bias={report.overallBias || "NEUTRAL"} /> : (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">No Report</span>
                      )}
                    </div>
                    {report ? (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Weekly Score</span>
                          <ScoreBadge score={report.totalScoreWeekly} />
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Monthly Score</span>
                          <ScoreBadge score={report.totalScoreMonthly} />
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">{report.weekLabel}</div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Click to view or generate</p>
                    )}
                    <div className="flex justify-end mt-2">
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          /* List View */
          <Card className="bg-card border-border/50">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Pair</th>
                      <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Bias</th>
                      <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Weekly</th>
                      <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Monthly</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Report Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPairs.map(pair => {
                      const report = reportMap[pair];
                      return (
                        <tr
                          key={pair}
                          className="border-b border-border/50 hover:bg-accent/30 transition-colors cursor-pointer"
                          onClick={() => navigate(`/pair-report/${pair}`)}
                        >
                          <td className="py-3 px-4 font-bold">{pair.slice(0, 3)}/{pair.slice(3, 6)}</td>
                          <td className="py-3 px-4 text-center">
                            {report ? <BiasTag bias={report.overallBias || "NEUTRAL"} /> : <span className="text-xs text-muted-foreground">--</span>}
                          </td>
                          <td className="py-3 px-4 text-center"><ScoreBadge score={report?.totalScoreWeekly ?? null} /></td>
                          <td className="py-3 px-4 text-center"><ScoreBadge score={report?.totalScoreMonthly ?? null} /></td>
                          <td className="py-3 px-4 text-xs text-muted-foreground">{report?.weekLabel || "No report"}</td>
                          <td className="py-3 px-4 text-center">
                            <Button variant="ghost" size="sm" className="text-xs">
                              View <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
