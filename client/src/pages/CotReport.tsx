import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface CotReportProps {
  reportId?: number;
}

function BiasIcon({ bias }: { bias: string }) {
  const lower = bias.toLowerCase();
  if (lower.includes("bullish")) return <TrendingUp className="h-4 w-4 text-[oklch(0.72_0.19_142)]" />;
  if (lower.includes("bearish")) return <TrendingDown className="h-4 w-4 text-[oklch(0.65_0.22_25)]" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function biasColor(bias: string) {
  const lower = bias.toLowerCase();
  if (lower.includes("bullish")) return "text-[oklch(0.72_0.19_142)]";
  if (lower.includes("bearish")) return "text-[oklch(0.65_0.22_25)]";
  return "text-muted-foreground";
}

function probColor(prob: number) {
  if (prob >= 80) return "text-[oklch(0.72_0.19_142)]";
  if (prob >= 65) return "text-[oklch(0.75_0.15_80)]";
  return "text-muted-foreground";
}

function formatNum(n: number) {
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

export default function CotReport({ reportId }: CotReportProps) {
  const latestQuery = trpc.cot.latest.useQuery(undefined, { enabled: !reportId });
  const specificQuery = trpc.cot.getById.useQuery({ id: reportId! }, { enabled: !!reportId });

  const report = reportId ? specificQuery.data : latestQuery.data;
  const isLoading = reportId ? specificQuery.isLoading : latestQuery.isLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg font-semibold">No COT Report Available</p>
        <p className="text-sm text-muted-foreground mt-2">Generate a report from the Dashboard.</p>
      </div>
    );
  }

  const currencies = (report.currencyAnalysis as any[]) || [];
  const bitcoin = report.bitcoinAnalysis as any;
  const metals = (report.metalsAnalysis as any[]) || [];
  const oil = report.oilAnalysis as any;
  const indices = (report.indicesAnalysis as any[]) || [];
  const themes = report.institutionalThemes as any;
  const rankings = (report.currencyRankings as any[]) || [];
  const strengthScores = (report.strengthScores as any[]) || [];
  const setups = (report.highProbabilitySetups as any[]) || [];
  const matrix = report.directionalMatrix as any;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{report.weekLabel}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          COT Report - Leveraged Funds Notes | Report Date: {report.reportDate}
        </p>
      </div>

      <Tabs defaultValue="currencies" className="w-full">
        <TabsList className="grid w-full grid-cols-6 h-auto">
          <TabsTrigger value="currencies" className="text-xs">Currencies</TabsTrigger>
          <TabsTrigger value="other" className="text-xs">BTC/Metals/Oil</TabsTrigger>
          <TabsTrigger value="rankings" className="text-xs">Rankings</TabsTrigger>
          <TabsTrigger value="setups" className="text-xs">Trade Setups</TabsTrigger>
          <TabsTrigger value="matrix" className="text-xs">Pair Matrix</TabsTrigger>
          <TabsTrigger value="summary" className="text-xs">Summary</TabsTrigger>
        </TabsList>

        {/* CURRENCIES TAB */}
        <TabsContent value="currencies" className="space-y-4 mt-4">
          <h2 className="text-lg font-semibold">Major Currencies - Institutional Flows</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {currencies.map((c: any) => (
              <Card key={c.symbol} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <BiasIcon bias={c.directionalBias} />
                      {c.symbol}
                      <span className="text-xs text-muted-foreground font-normal">({c.name})</span>
                    </CardTitle>
                    <Badge variant="outline" className={`${biasColor(c.directionalBias)} border-current/30`}>
                      {c.probability}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-secondary/50 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">Net Change</div>
                      <div className={`text-sm font-mono font-bold ${c.netChange >= 0 ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                        {c.netChange >= 0 ? "+" : ""}{formatNum(c.netChange)}
                      </div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">Net Pos</div>
                      <div className="text-sm font-mono font-bold">{formatNum(c.netPositions)}</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-2">
                      <div className="text-[10px] text-muted-foreground uppercase">OI Change</div>
                      <div className={`text-sm font-mono font-bold ${c.oiChange >= 0 ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                        {c.oiChange >= 0 ? "+" : ""}{formatNum(c.oiChange)}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-secondary/30 rounded p-1.5">
                      <span className="text-muted-foreground">Chg Longs: </span>
                      <span className={c.changeLongs >= 0 ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}>
                        {c.changeLongs >= 0 ? "+" : ""}{formatNum(c.changeLongs)}
                      </span>
                    </div>
                    <div className="bg-secondary/30 rounded p-1.5">
                      <span className="text-muted-foreground">Chg Shorts: </span>
                      <span className={c.changeShorts >= 0 ? "text-[oklch(0.65_0.22_25)]" : "text-[oklch(0.72_0.19_142)]"}>
                        {c.changeShorts >= 0 ? "+" : ""}{formatNum(c.changeShorts)}
                      </span>
                    </div>
                  </div>
                  <div className="border-t border-border/50 pt-3">
                    <p className="text-sm text-muted-foreground leading-relaxed">{c.interpretation}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-sm font-semibold ${biasColor(c.directionalBias)}`}>
                        {c.directionalBias}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* BTC/METALS/OIL/INDICES TAB */}
        <TabsContent value="other" className="space-y-6 mt-4">
          {bitcoin && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Bitcoin</h2>
              <InstrumentCard data={bitcoin} />
            </div>
          )}
          {metals.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Metals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {metals.map((m: any) => <InstrumentCard key={m.symbol} data={m} />)}
              </div>
            </div>
          )}
          {oil && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Oil</h2>
              <InstrumentCard data={oil} />
            </div>
          )}
          {indices.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Indices</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {indices.map((i: any) => <InstrumentCard key={i.symbol} data={i} />)}
              </div>
            </div>
          )}
        </TabsContent>

        {/* RANKINGS TAB */}
        <TabsContent value="rankings" className="space-y-6 mt-4">
          <h2 className="text-lg font-semibold">Currency Strength Rankings</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-3 px-4 font-semibold">Rank</th>
                      <th className="text-left py-3 px-4 font-semibold">Currency</th>
                      <th className="text-left py-3 px-4 font-semibold">Institutional Bias</th>
                      <th className="text-right py-3 px-4 font-semibold">Strength Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankings.sort((a: any, b: any) => a.rank - b.rank).map((r: any) => (
                      <tr key={r.currency} className="border-b border-border/30 hover:bg-secondary/30">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{r.rank}</td>
                        <td className="py-3 px-4 font-bold text-lg">{r.currency}</td>
                        <td className="py-3 px-4 text-muted-foreground">{r.institutionalBias}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full transition-all"
                                style={{ width: `${r.strengthScore}%` }}
                              />
                            </div>
                            <span className="font-mono font-bold w-8 text-right">{r.strengthScore}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <h2 className="text-lg font-semibold">Strength Scores for Week Ahead</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {strengthScores.sort((a: any, b: any) => b.score - a.score).map((s: any) => (
              <Card key={s.currency} className="text-center">
                <CardContent className="pt-4 pb-4">
                  <div className="text-lg font-bold">{s.currency}</div>
                  <div className={`text-3xl font-mono font-bold mt-1 ${s.score >= 70 ? "text-[oklch(0.72_0.19_142)]" : s.score >= 50 ? "text-[oklch(0.75_0.15_80)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                    {s.score}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* TRADE SETUPS TAB */}
        <TabsContent value="setups" className="space-y-6 mt-4">
          <h2 className="text-lg font-semibold">High Probability FX Trades This Week</h2>

          {[1, 2].map(tier => {
            const tierSetups = setups.filter((s: any) => s.tier === tier);
            if (tierSetups.length === 0) return null;
            return (
              <div key={tier}>
                <h3 className="text-base font-semibold mb-3">
                  Tier {tier} {tier === 1 ? "(>=90%)" : "(80-89%)"}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tierSetups.map((s: any) => (
                    <Card key={s.pair} className={`border-l-4 ${s.direction === "BUY" ? "border-l-[oklch(0.72_0.19_142)]" : "border-l-[oklch(0.65_0.22_25)]"}`}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-lg font-bold">{s.pair}</span>
                          <Badge className={s.direction === "BUY" ? "bg-[oklch(0.72_0.19_142)]/10 text-[oklch(0.72_0.19_142)] hover:bg-[oklch(0.72_0.19_142)]/20" : "bg-[oklch(0.65_0.22_25)]/10 text-[oklch(0.65_0.22_25)] hover:bg-[oklch(0.65_0.22_25)]/20"}>
                            {s.direction}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{s.reasoning}</p>
                        <div className="flex items-center justify-between mt-3 text-xs">
                          <span>Probability: <strong className={probColor(s.probability)}>{s.probability}%</strong></span>
                          <span>Structure: <strong>{s.structure}</strong></span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}

          <h2 className="text-lg font-semibold mt-8">Highest Probability Institutional Trades</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-2 px-4 font-semibold">Pair</th>
                      <th className="text-left py-2 px-4 font-semibold">Direction</th>
                      <th className="text-right py-2 px-4 font-semibold">Probability</th>
                      <th className="text-left py-2 px-4 font-semibold">Structure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {setups.sort((a: any, b: any) => b.probability - a.probability).map((s: any) => (
                      <tr key={s.pair} className="border-b border-border/30 hover:bg-secondary/30">
                        <td className="py-2 px-4 font-bold">{s.pair}</td>
                        <td className="py-2 px-4">
                          <span className={`font-semibold ${s.direction === "BUY" ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                            {s.direction}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-right font-mono font-bold">{s.probability}%</td>
                        <td className="py-2 px-4 text-muted-foreground">{s.structure}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PAIR MATRIX TAB */}
        <TabsContent value="matrix" className="space-y-6 mt-4">
          <h2 className="text-lg font-semibold">26-Pair Directional Probability Matrix</h2>
          {matrix && (
            <>
              <MatrixTable title="USD Majors" entries={matrix.usdMajors} />
              <MatrixTable title="EUR Crosses" entries={matrix.eurCrosses} />
              <MatrixTable title="GBP Crosses" entries={matrix.gbpCrosses} />
              <MatrixTable title="AUD Crosses" entries={matrix.audCrosses} />
              <MatrixTable title="CAD Crosses" entries={matrix.cadCrosses} />
              <MatrixTable title="NZD Crosses" entries={matrix.nzdCrosses} />
              {matrix.exoticPairs?.length > 0 && (
                <MatrixTable title="Exotic Pairs" entries={matrix.exoticPairs} />
              )}
            </>
          )}
        </TabsContent>

        {/* SUMMARY TAB */}
        <TabsContent value="summary" className="space-y-6 mt-4">
          <h2 className="text-lg font-semibold">Institutional Themes This Week</h2>
          {themes && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-l-4 border-l-[oklch(0.72_0.19_142)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[oklch(0.72_0.19_142)]">Buying</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(themes.buying || []).map((item: string) => (
                      <Badge key={item} variant="outline" className="text-[oklch(0.72_0.19_142)] border-[oklch(0.72_0.19_142)]/30">{item}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-[oklch(0.65_0.22_25)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[oklch(0.65_0.22_25)]">Selling</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(themes.selling || []).map((item: string) => (
                      <Badge key={item} variant="outline" className="text-[oklch(0.65_0.22_25)] border-[oklch(0.65_0.22_25)]/30">{item}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-[oklch(0.75_0.15_80)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-[oklch(0.75_0.15_80)]">Short Covering</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(themes.shortCovering || []).map((item: string) => (
                      <Badge key={item} variant="outline" className="text-[oklch(0.75_0.15_80)] border-[oklch(0.75_0.15_80)]/30">{item}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InstrumentCard({ data }: { data: any }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-base font-bold">{data.name || data.symbol}</span>
          <Badge variant="outline" className={`${biasColor(data.bias)} border-current/30`}>
            {data.probability}%
          </Badge>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
          <div className="bg-secondary/50 rounded p-2">
            <div className="text-muted-foreground">Net Change</div>
            <div className={`font-mono font-bold ${data.netChange >= 0 ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
              {data.netChange >= 0 ? "+" : ""}{formatNum(data.netChange)}
            </div>
          </div>
          <div className="bg-secondary/50 rounded p-2">
            <div className="text-muted-foreground">Net Pos</div>
            <div className="font-mono font-bold">{formatNum(data.netPositions)}</div>
          </div>
          <div className="bg-secondary/50 rounded p-2">
            <div className="text-muted-foreground">OI Change</div>
            <div className={`font-mono font-bold ${data.oiChange >= 0 ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
              {data.oiChange >= 0 ? "+" : ""}{formatNum(data.oiChange)}
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{data.interpretation}</p>
        <div className={`text-sm font-semibold mt-2 ${biasColor(data.bias)}`}>{data.bias}</div>
      </CardContent>
    </Card>
  );
}

function MatrixTable({ title, entries }: { title: string; entries: any[] }) {
  if (!entries || entries.length === 0) return null;
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-2 px-3 font-semibold">Pair</th>
                <th className="text-left py-2 px-3 font-semibold">Direction</th>
                <th className="text-right py-2 px-3 font-semibold">Probability</th>
                <th className="text-left py-2 px-3 font-semibold">Structure</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e: any) => (
                <tr key={e.pair} className="border-b border-border/30 hover:bg-secondary/30">
                  <td className="py-2 px-3 font-bold">{e.pair}</td>
                  <td className="py-2 px-3">
                    <span className={`font-semibold ${e.direction === "BUY" ? "text-[oklch(0.72_0.19_142)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                      {e.direction}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold">{e.probability}%</td>
                  <td className="py-2 px-3 text-muted-foreground">{e.structure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
