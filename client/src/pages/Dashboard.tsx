import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, TrendingUp, Activity, Landmark, BarChart3, RefreshCw, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const latestReport = trpc.cot.latest.useQuery();
  const sentiment = trpc.sentiment.get.useQuery();
  const isAdmin = user?.role === "admin";

  const generateReport = trpc.cot.generate.useMutation({
    onSuccess: () => {
      toast.success("COT Report generated successfully!");
      latestReport.refetch();
    },
    onError: (err) => toast.error(`Failed to generate report: ${err.message}`),
  });

  const refreshSentiment = trpc.sentiment.refresh.useMutation({
    onSuccess: () => {
      toast.success("Market data refreshed!");
      sentiment.refetch();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  const seedCentralBank = trpc.centralBank.seed.useMutation({
    onSuccess: () => toast.success("Central bank data seeded!"),
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  const seedFundamentals = trpc.fundamentals.seed.useMutation({
    onSuccess: () => toast.success("Fundamentals data seeded!"),
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  const report = latestReport.data;
  const themes = report?.institutionalThemes as any;
  const rankings = report?.currencyRankings as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back, {user?.name || "Trader"}. Here is your market overview.
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => generateReport.mutate()}
              disabled={generateReport.isPending}
            >
              {generateReport.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Generate COT Report
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                refreshSentiment.mutate();
                seedCentralBank.mutate();
                seedFundamentals.mutate();
              }}
              disabled={refreshSentiment.isPending}
            >
              {refreshSentiment.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Refresh All Data
            </Button>
          </div>
        )}
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation("/cot-report")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">COT Report</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {report ? (
              <div>
                <p className="text-lg font-bold">{report.weekLabel}</p>
                <p className="text-xs text-muted-foreground mt-1">Latest institutional flow analysis</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No report generated yet</p>
            )}
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation("/trading-bias")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Trading Bias</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {report?.tradingBias ? (
              <div>
                <p className="text-lg font-bold">{(report.tradingBias as any[]).length} Pairs Analyzed</p>
                <p className="text-xs text-muted-foreground mt-1">LONG/SHORT/NEUTRAL signals</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Generate a report first</p>
            )}
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation("/market-sentiment")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Market Sentiment</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {sentiment.data ? (
              <div>
                <p className="text-lg font-bold capitalize">{sentiment.data.riskAppetite?.replace("-", " ")}</p>
                <p className="text-xs text-muted-foreground mt-1">VIX: {sentiment.data.vix} | DXY: {sentiment.data.usdIndex}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Refresh to load market data</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Institutional Themes Summary */}
      {themes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Institutional Themes This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[oklch(0.72_0.19_142)]">Buying</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(themes.buying || []).map((item: string) => (
                    <span key={item} className="px-2 py-0.5 rounded text-xs font-medium bg-[oklch(0.72_0.19_142)]/10 text-[oklch(0.72_0.19_142)]">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[oklch(0.65_0.22_25)]">Selling</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(themes.selling || []).map((item: string) => (
                    <span key={item} className="px-2 py-0.5 rounded text-xs font-medium bg-[oklch(0.65_0.22_25)]/10 text-[oklch(0.65_0.22_25)]">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[oklch(0.75_0.15_80)]">Short Covering</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(themes.shortCovering || []).map((item: string) => (
                    <span key={item} className="px-2 py-0.5 rounded text-xs font-medium bg-[oklch(0.75_0.15_80)]/10 text-[oklch(0.75_0.15_80)]">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Currency Rankings */}
      {rankings && rankings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Currency Strength Rankings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {rankings.sort((a: any, b: any) => a.rank - b.rank).map((r: any) => (
                <div key={r.currency} className="text-center p-3 rounded-lg bg-secondary/50 border border-border/50">
                  <div className="text-xs text-muted-foreground">#{r.rank}</div>
                  <div className="text-lg font-bold mt-1">{r.currency}</div>
                  <div className="text-2xl font-mono font-bold text-primary mt-1">{r.strengthScore}</div>
                  <div className="text-[10px] text-muted-foreground mt-1 leading-tight">{r.institutionalBias}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!report && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Report Available</h3>
            <p className="text-sm text-muted-foreground mt-2 text-center max-w-md">
              {isAdmin
                ? 'Click "Generate COT Report" above to fetch the latest CFTC data and generate an institutional analysis report.'
                : "The administrator has not yet generated a COT report. Please check back later."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
