import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Shield, Zap, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";

export default function MarketSentiment() {
  const { user } = useAuth();
  const sentimentQuery = trpc.sentiment.get.useQuery();
  const isAdmin = user?.role === "admin";

  const refreshSentiment = trpc.sentiment.refresh.useMutation({
    onSuccess: () => {
      toast.success("Market sentiment refreshed!");
      sentimentQuery.refetch();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  if (sentimentQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const data = sentimentQuery.data;
  const indicators = (data?.keyIndicators as any) || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Market Sentiment</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time risk appetite and key market indicators
          </p>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => refreshSentiment.mutate()}
            disabled={refreshSentiment.isPending}
          >
            {refreshSentiment.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            Refresh Data
          </Button>
        )}
      </div>

      {!data ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Activity className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Sentiment Data</h3>
            <p className="text-sm text-muted-foreground mt-2">
              {isAdmin ? 'Click "Refresh Data" to fetch the latest market sentiment.' : "Waiting for admin to refresh market data."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Risk Appetite Gauge */}
          <Card className="overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Risk Appetite Gauge</h2>
                <RiskGauge appetite={data.riskAppetite || "neutral"} />
                <div className="mt-4 text-center">
                  <div className={`text-2xl font-bold capitalize ${
                    data.riskAppetite === "risk-on" ? "text-[oklch(0.72_0.19_142)]" :
                    data.riskAppetite === "risk-off" ? "text-[oklch(0.65_0.22_25)]" :
                    "text-[oklch(0.75_0.15_80)]"
                  }`}>
                    {data.riskAppetite?.replace("-", " ").toUpperCase()}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {data.riskAppetite === "risk-on" ? "Markets favor higher-yielding assets. VIX is low." :
                     data.riskAppetite === "risk-off" ? "Markets favor safe havens. Elevated volatility." :
                     "Mixed signals. Markets are indecisive."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <IndicatorCard
              title="VIX"
              value={indicators.vix?.value || data.vix || "N/A"}
              change={indicators.vix?.change || "0"}
              description="Fear Index"
              inverse
            />
            <IndicatorCard
              title="USD Index (DXY)"
              value={indicators.usdIndex?.value || data.usdIndex || "N/A"}
              change={indicators.usdIndex?.change || "0"}
              description="Dollar Strength"
            />
            <IndicatorCard
              title="S&P 500"
              value={indicators.sp500?.value || data.sp500 || "N/A"}
              change={indicators.sp500?.change || "0"}
              description="US Equities"
            />
            <IndicatorCard
              title="Gold"
              value={indicators.gold?.value || "N/A"}
              change={indicators.gold?.change || "0"}
              description="Safe Haven"
            />
            <IndicatorCard
              title="US 10Y Yield"
              value={indicators.us10y?.value || "N/A"}
              change={indicators.us10y?.change || "0"}
              description="Bond Market"
            />
          </div>

          {/* Sentiment Interpretation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sentiment Interpretation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[oklch(0.75_0.15_80)]" />
                    <span className="text-sm font-semibold">VIX Signal</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {parseFloat(data.vix || "0") < 16
                      ? "Low volatility environment. Complacency may lead to sudden moves."
                      : parseFloat(data.vix || "0") > 25
                      ? "High fear levels. Potential for mean reversion or further panic."
                      : "Moderate volatility. Normal trading conditions."}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">USD Strength</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {parseFloat(data.usdIndex || "0") > 105
                      ? "Strong dollar environment. Pressure on commodities and EM currencies."
                      : parseFloat(data.usdIndex || "0") < 100
                      ? "Weak dollar. Supportive for risk assets and commodities."
                      : "Dollar in neutral range. Watch for breakout direction."}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[oklch(0.72_0.19_142)]" />
                    <span className="text-sm font-semibold">Equity Signal</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {parseFloat(indicators.sp500?.change || "0") > 0
                      ? "Equities trending higher. Risk-on sentiment prevails."
                      : "Equities under pressure. Defensive positioning recommended."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Activity(props: any) {
  return <Zap {...props} />;
}

function RiskGauge({ appetite }: { appetite: string }) {
  const angle = appetite === "risk-on" ? 30 : appetite === "risk-off" ? 150 : 90;
  return (
    <div className="relative w-48 h-24">
      <svg viewBox="0 0 200 100" className="w-full h-full">
        {/* Background arc */}
        <path d="M 10 95 A 90 90 0 0 1 190 95" fill="none" stroke="oklch(0.28 0.015 260)" strokeWidth="12" strokeLinecap="round" />
        {/* Green zone */}
        <path d="M 10 95 A 90 90 0 0 1 70 15" fill="none" stroke="oklch(0.72 0.19 142)" strokeWidth="12" strokeLinecap="round" opacity="0.6" />
        {/* Yellow zone */}
        <path d="M 70 15 A 90 90 0 0 1 130 15" fill="none" stroke="oklch(0.75 0.15 80)" strokeWidth="12" strokeLinecap="round" opacity="0.6" />
        {/* Red zone */}
        <path d="M 130 15 A 90 90 0 0 1 190 95" fill="none" stroke="oklch(0.65 0.22 25)" strokeWidth="12" strokeLinecap="round" opacity="0.6" />
        {/* Needle */}
        <line
          x1="100" y1="95"
          x2={100 + 70 * Math.cos((angle * Math.PI) / 180 + Math.PI)}
          y2={95 + 70 * Math.sin((angle * Math.PI) / 180 + Math.PI)}
          stroke="oklch(0.93 0.005 260)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="100" cy="95" r="6" fill="oklch(0.93 0.005 260)" />
      </svg>
      <div className="absolute bottom-0 left-0 text-[10px] text-[oklch(0.72_0.19_142)] font-semibold">RISK ON</div>
      <div className="absolute bottom-0 right-0 text-[10px] text-[oklch(0.65_0.22_25)] font-semibold">RISK OFF</div>
    </div>
  );
}

function IndicatorCard({ title, value, change, description, inverse }: {
  title: string; value: string; change: string; description: string; inverse?: boolean;
}) {
  const changeNum = parseFloat(change);
  const isPositive = inverse ? changeNum < 0 : changeNum > 0;
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="text-xs text-muted-foreground uppercase tracking-wider">{title}</div>
        <div className="text-2xl font-mono font-bold mt-1">{value}</div>
        <div className="flex items-center gap-1 mt-1">
          {changeNum !== 0 && (
            <>
              {isPositive ? (
                <TrendingUp className="h-3 w-3 text-[oklch(0.72_0.19_142)]" />
              ) : (
                <TrendingDown className="h-3 w-3 text-[oklch(0.65_0.22_25)]" />
              )}
              <span className={`text-xs font-mono ${isPositive ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                {changeNum > 0 ? "+" : ""}{change}%
              </span>
            </>
          )}
        </div>
        <div className="text-[10px] text-muted-foreground mt-1">{description}</div>
      </CardContent>
    </Card>
  );
}
