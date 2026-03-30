import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function TradingBias() {
  const latestReport = trpc.cot.latest.useQuery();
  const report = latestReport.data;

  if (latestReport.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!report || !report.tradingBias) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg font-semibold">No Trading Bias Data</p>
        <p className="text-sm text-muted-foreground mt-2">Generate a COT report from the Dashboard first.</p>
      </div>
    );
  }

  const biasCards = (report.tradingBias as any[]) || [];
  const longCards = biasCards.filter(b => b.bias === "LONG");
  const shortCards = biasCards.filter(b => b.bias === "SHORT");
  const neutralCards = biasCards.filter(b => b.bias === "NEUTRAL");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Trading Bias Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {report.weekLabel} - Institutional directional bias for major and cross pairs
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-[oklch(0.72_0.19_142)]">
          <CardContent className="pt-4 flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-[oklch(0.72_0.19_142)]" />
            <div>
              <div className="text-2xl font-bold">{longCards.length}</div>
              <div className="text-xs text-muted-foreground">LONG Signals</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-[oklch(0.65_0.22_25)]">
          <CardContent className="pt-4 flex items-center gap-3">
            <TrendingDown className="h-8 w-8 text-[oklch(0.65_0.22_25)]" />
            <div>
              <div className="text-2xl font-bold">{shortCards.length}</div>
              <div className="text-xs text-muted-foreground">SHORT Signals</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-muted-foreground">
          <CardContent className="pt-4 flex items-center gap-3">
            <Minus className="h-8 w-8 text-muted-foreground" />
            <div>
              <div className="text-2xl font-bold">{neutralCards.length}</div>
              <div className="text-xs text-muted-foreground">NEUTRAL</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bias Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {biasCards.sort((a, b) => b.probability - a.probability).map((card: any) => {
          const isLong = card.bias === "LONG";
          const isShort = card.bias === "SHORT";
          const borderColor = isLong
            ? "border-l-[oklch(0.72_0.19_142)]"
            : isShort
            ? "border-l-[oklch(0.65_0.22_25)]"
            : "border-l-muted-foreground";
          const bgColor = isLong
            ? "bg-[oklch(0.72_0.19_142)]/5"
            : isShort
            ? "bg-[oklch(0.65_0.22_25)]/5"
            : "bg-secondary/30";
          const textColor = isLong
            ? "text-[oklch(0.72_0.19_142)]"
            : isShort
            ? "text-[oklch(0.65_0.22_25)]"
            : "text-muted-foreground";
          const badgeBg = isLong
            ? "bg-[oklch(0.72_0.19_142)]/10 text-[oklch(0.72_0.19_142)] hover:bg-[oklch(0.72_0.19_142)]/20"
            : isShort
            ? "bg-[oklch(0.65_0.22_25)]/10 text-[oklch(0.65_0.22_25)] hover:bg-[oklch(0.65_0.22_25)]/20"
            : "bg-secondary text-muted-foreground";

          return (
            <Card key={card.pair} className={`border-l-4 ${borderColor} ${bgColor}`}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {isLong && <TrendingUp className="h-5 w-5 text-[oklch(0.72_0.19_142)]" />}
                    {isShort && <TrendingDown className="h-5 w-5 text-[oklch(0.65_0.22_25)]" />}
                    {!isLong && !isShort && <Minus className="h-5 w-5 text-muted-foreground" />}
                    <span className="text-lg font-bold">{card.pair}</span>
                  </div>
                  <Badge className={badgeBg}>
                    {card.bias}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{card.reasoning}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                  <span className="text-xs text-muted-foreground">Probability</span>
                  <span className={`text-sm font-mono font-bold ${textColor}`}>{card.probability}%</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
