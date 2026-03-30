import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2, TrendingUp, TrendingDown, AlertTriangle, Calendar, Target, Shield, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function CbReport() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [expandedBanks, setExpandedBanks] = useState<Record<number, boolean>>({});

  const { data: report, isLoading, refetch } = trpc.cbReport.latest.useQuery();
  const generateMutation = trpc.cbReport.generate.useMutation({
    onSuccess: () => {
      toast.success("CB Institutional Report generated successfully!");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleBank = (idx: number) => {
    setExpandedBanks(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const banksAnalyzed = report?.banksAnalyzed as any[] | null;
  const summaryTable = report?.summaryTable as any[] | null;
  const currencyRanking = report?.currencyRanking as any[] | null;
  const divergences = report?.divergences as any[] | null;
  const nextMeetingOutlook = report?.nextMeetingOutlook as any | null;
  const macroTheme = report?.macroTheme as any | null;
  const policyStanceSpectrum = report?.policyStanceSpectrum as any[] | null;
  const policyBlocs = report?.policyBlocs as any[] | null;
  const highestProbTrades = report?.highestProbTrades as any[] | null;
  const tradeSetupTiers = report?.tradeSetupTiers as any[] | null;
  const timeHorizonTable = report?.timeHorizonTable as any[] | null;
  const invalidationFactors = report?.invalidationFactors as any[] | null;
  const marketPositioning = report?.marketPositioning as any | null;
  const crossPairRanking = report?.crossPairRanking as any[] | null;
  const topTrade = report?.topTrade as any | null;
  const nextMeetingsSchedule = report?.nextMeetingsSchedule as any[] | null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Central Banks Institutional Report</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {report ? report.reportTitle : "No report generated yet"}
          </p>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map(m => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["2025", "2026", "2027"].map(y => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={() => generateMutation.mutate({ month: selectedMonth, year: selectedYear })}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Generating...</>
              ) : (
                <><Building2 className="h-4 w-4 mr-2" /> Generate Report</>
              )}
            </Button>
          </div>
        )}
      </div>

      {!report ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No Central Banks Institutional Report has been generated yet.
              {isAdmin && " Select a month and click Generate Report to create one."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Section 1: Individual Bank Analysis */}
          {banksAnalyzed && banksAnalyzed.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Central Banks That Met This Cycle
              </h2>
              <div className="space-y-3">
                {banksAnalyzed.map((bank: any, idx: number) => (
                  <Card key={idx} className="overflow-hidden">
                    <button
                      className="w-full text-left"
                      onClick={() => toggleBank(idx)}
                    >
                      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center">
                            {bank.number}
                          </span>
                          <div>
                            <span className="font-semibold">{bank.bank}</span>
                            <span className="text-muted-foreground ml-2">({bank.currency})</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            bank.tone?.toLowerCase().includes("bullish") ? "default" :
                            bank.tone?.toLowerCase().includes("bearish") ? "destructive" : "secondary"
                          }>
                            {bank.tone}
                          </Badge>
                          <Badge variant="outline">{bank.decision}</Badge>
                          {expandedBanks[idx] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                      </CardHeader>
                    </button>
                    {expandedBanks[idx] && (
                      <CardContent className="pt-0 px-4 pb-4 space-y-4">
                        <Separator />
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Before Meeting</h4>
                          <ul className="list-disc list-inside text-sm space-y-0.5">
                            {bank.beforeMeeting?.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Decision</h4>
                          <p className="text-sm font-medium">{bank.decision}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Tone</h4>
                          <p className="text-sm font-medium">{bank.tone}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Why?</h4>
                          <ul className="list-disc list-inside text-sm space-y-0.5">
                            {bank.toneExplanation?.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Forward Guidance</h4>
                          <ul className="list-disc list-inside text-sm space-y-0.5">
                            {bank.forwardGuidance?.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-muted-foreground mb-1">What This Means</h4>
                          <ul className="text-sm space-y-0.5">
                            {bank.meaning?.map((item: string, i: number) => (
                              <li key={i} className="flex items-start gap-1">
                                <ArrowRight className="h-3 w-3 mt-1 flex-shrink-0 text-primary" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 2: Summary Table */}
          {summaryTable && summaryTable.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Summary Table</h2>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 font-semibold">Central Bank</th>
                          <th className="text-left p-3 font-semibold">Decision</th>
                          <th className="text-left p-3 font-semibold">Tone</th>
                          <th className="text-left p-3 font-semibold">Surprise Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summaryTable.map((row: any, idx: number) => (
                          <tr key={idx} className="border-b last:border-0">
                            <td className="p-3 font-medium">{row.bank}</td>
                            <td className="p-3">{row.decision}</td>
                            <td className="p-3">
                              <Badge variant={
                                row.tone?.toLowerCase().includes("bullish") ? "default" :
                                row.tone?.toLowerCase().includes("bearish") ? "destructive" : "secondary"
                              } className="text-xs">
                                {row.tone}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <Badge variant={
                                row.surpriseLevel === "High" ? "destructive" :
                                row.surpriseLevel === "Medium" ? "default" : "secondary"
                              } className="text-xs">
                                {row.surpriseLevel}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 3: Currency Ranking */}
          {currencyRanking && currencyRanking.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Currency Ranking Based on Meetings</h2>
              <p className="text-xs text-muted-foreground mb-3 italic">This ranking reflects policy divergence, not economic strength.</p>
              <div className="space-y-2">
                {currencyRanking.map((item: any) => (
                  <Card key={item.rank} className="overflow-hidden">
                    <CardContent className="p-3 flex items-center gap-3">
                      <span className={`text-lg font-bold w-8 text-center ${
                        item.rank <= 2 ? "text-green-400" : item.rank >= 6 ? "text-red-400" : "text-yellow-400"
                      }`}>
                        {item.rank}
                      </span>
                      <div>
                        <span className="font-semibold">{item.currency}</span>
                        <span className="text-muted-foreground text-sm ml-2">– {item.reasoning}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 4: Biggest Divergences */}
          {divergences && divergences.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-1">The Biggest Divergences</h2>
              <p className="text-xs text-muted-foreground mb-3">(this is where FX trends come from)</p>
              <div className="grid gap-3 md:grid-cols-3">
                {divergences.map((div: any, idx: number) => (
                  <Card key={idx}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Divergence #{idx + 1}: {div.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <ul className="list-disc list-inside text-sm space-y-0.5">
                        {div.points?.map((p: string, i: number) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                      <div className="flex items-center gap-1 text-sm font-medium text-primary">
                        <ArrowRight className="h-3 w-3" />
                        {div.implication}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 5: Next Meeting Outlook */}
          {nextMeetingOutlook && (
            <section>
              <h2 className="text-lg font-semibold mb-3">What the Tone Means for Next Meetings</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <Card className="border-green-500/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-400" /> Most Likely to Hike
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="list-decimal list-inside text-sm space-y-0.5">
                      {nextMeetingOutlook.mostLikelyToHike?.map((b: any, i: number) => (
                        <li key={i}>{b.bank} ({b.currency})</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
                <Card className="border-red-500/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-red-400" /> Most Likely to Cut
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="list-decimal list-inside text-sm space-y-0.5">
                      {nextMeetingOutlook.mostLikelyToCut?.map((b: any, i: number) => (
                        <li key={i}>{b.bank} ({b.currency})</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
                <Card className="border-yellow-500/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-400" /> Most Uncertain
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside text-sm space-y-0.5">
                      {nextMeetingOutlook.mostUncertain?.map((b: any, i: number) => (
                        <li key={i}>{b.bank} ({b.currency})</li>
                      ))}
                    </ul>
                    {nextMeetingOutlook.note && (
                      <p className="text-xs text-muted-foreground mt-2 italic">{nextMeetingOutlook.note}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </section>
          )}

          {/* Section 6: Macro Theme */}
          {macroTheme && (
            <section>
              <h2 className="text-lg font-semibold mb-3">The Macro Theme Driving All Decisions</h2>
              <Card className="bg-muted/30">
                <CardContent className="p-4 space-y-3">
                  <p className="font-medium">{macroTheme.title}</p>
                  <p className="text-sm text-muted-foreground">{macroTheme.description}</p>
                  {macroTheme.chain && macroTheme.chain.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      {macroTheme.chain.map((item: string, idx: number) => (
                        <span key={idx} className="flex items-center gap-1">
                          {idx > 0 && <ArrowRight className="h-3 w-3 text-primary" />}
                          <span className="font-medium">{item}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 7: Policy Stance Spectrum */}
          {policyStanceSpectrum && policyStanceSpectrum.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-1">Final Ranking: Policy Stance Spectrum</h2>
              <p className="text-xs text-muted-foreground mb-3">Most bullish → most bearish</p>
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-wrap gap-2">
                    {policyStanceSpectrum.map((item: any) => {
                      const total = policyStanceSpectrum.length;
                      const pct = (item.rank - 1) / (total - 1);
                      const colorClass = pct < 0.3 ? "bg-green-500/20 text-green-400 border-green-500/30" :
                        pct > 0.7 ? "bg-red-500/20 text-red-400 border-red-500/30" :
                        "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
                      return (
                        <div key={item.rank} className={`rounded-lg border px-3 py-2 text-center ${colorClass}`}>
                          <div className="text-xs font-medium opacity-70">#{item.rank}</div>
                          <div className="font-semibold text-sm">{item.bank}</div>
                          <div className="text-xs">({item.currency})</div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 8: Policy Blocs */}
          {policyBlocs && policyBlocs.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Core Macro Theme: Policy Blocs</h2>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {policyBlocs.map((bloc: any, idx: number) => (
                  <Card key={idx}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{bloc.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-0.5">
                        {bloc.countries?.map((c: string, i: number) => (
                          <li key={i} className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2 italic">
                This type of fragmentation is exactly what produces multi-week FX trends.
              </p>
            </section>
          )}

          {/* Section 9: Highest-Probability Trades */}
          {highestProbTrades && highestProbTrades.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-1">Highest-Probability Trades (Ranked)</h2>
              <p className="text-xs text-muted-foreground mb-3">
                Ranked by: policy divergence, macro momentum, historical central-bank reaction patterns
              </p>
              <div className="space-y-4">
                {highestProbTrades.map((trade: any) => (
                  <Card key={trade.rank} className="overflow-hidden">
                    <CardHeader className="pb-2 bg-muted/30">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">
                          {trade.rank}) {trade.name}
                        </CardTitle>
                        <Badge variant={trade.direction === "LONG" ? "default" : "destructive"}>
                          {trade.direction}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground mb-1">Why Institutions Like It</h4>
                        <ul className="list-disc list-inside text-sm space-y-0.5">
                          {trade.whyInstitutionsLikeIt?.map((item: string, i: number) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground mb-1">Trade Logic</h4>
                        <p className="text-sm">{trade.tradeLogic}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground mb-1">Hedge-Fund Positioning Behaviour</h4>
                        <p className="text-sm">{trade.hedgeFundBehavior}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 10: Trade Setup Tiers */}
          {tradeSetupTiers && tradeSetupTiers.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Trade Setups Institutional Desks Would Prioritize</h2>
              <div className="grid gap-3 md:grid-cols-3">
                {tradeSetupTiers.map((tier: any) => (
                  <Card key={tier.tier} className={
                    tier.tier === 1 ? "border-green-500/30" :
                    tier.tier === 2 ? "border-yellow-500/30" : "border-muted"
                  }>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{tier.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ol className="list-decimal list-inside text-sm space-y-0.5">
                        {tier.pairs?.map((p: string, i: number) => (
                          <li key={i} className="font-medium">{p}</li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 11: Time Horizon Table */}
          {timeHorizonTable && timeHorizonTable.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Expected Time Horizon of These Trades</h2>
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-semibold">Pair</th>
                        <th className="text-left p-3 font-semibold">Expected Trend Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timeHorizonTable.map((row: any, idx: number) => (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="p-3 font-medium">{row.pair}</td>
                          <td className="p-3">{row.expectedDuration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
              <p className="text-xs text-muted-foreground mt-2 italic">
                Institutional traders rarely close these quickly unless data contradicts central bank narrative.
              </p>
            </section>
          )}

          {/* Section 12: Invalidation Factors */}
          {invalidationFactors && invalidationFactors.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">
                <Shield className="h-5 w-5 text-destructive" />
                What Would Invalidate These Trades
              </h2>
              <p className="text-xs text-muted-foreground mb-3">
                Hedge funds care more about what breaks a trade than why it works.
              </p>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {invalidationFactors.map((item: any, idx: number) => (
                  <Card key={idx} className="border-destructive/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-destructive">{item.category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc list-inside text-sm space-y-0.5">
                        {item.factors?.map((f: string, i: number) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Section 13: Market Positioning */}
          {marketPositioning && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Market Positioning (Important but Often Ignored)</h2>
              <Card className="bg-muted/30">
                <CardContent className="p-4 space-y-3">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground mb-1">Before This Week</h4>
                      <p className="text-sm">{marketPositioning.before}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground mb-1">After This Week</h4>
                      <p className="text-sm">{marketPositioning.after}</p>
                    </div>
                  </div>
                  <Separator />
                  <p className="text-sm font-medium text-primary">{marketPositioning.implication}</p>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 14: Cross-Pair Probability Ranking */}
          {crossPairRanking && crossPairRanking.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Cross-Pair Probability Ranking</h2>
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-semibold">Rank</th>
                        <th className="text-left p-3 font-semibold">Pair</th>
                        <th className="text-left p-3 font-semibold">Probability of Sustained Move</th>
                      </tr>
                    </thead>
                    <tbody>
                      {crossPairRanking.map((row: any) => (
                        <tr key={row.rank} className="border-b last:border-0">
                          <td className="p-3 font-bold">{row.rank}</td>
                          <td className="p-3 font-medium">{row.pair}</td>
                          <td className="p-3">
                            <Badge variant={
                              row.probability?.toLowerCase().includes("very high") ? "default" :
                              row.probability?.toLowerCase().includes("high") ? "default" :
                              row.probability?.toLowerCase().includes("medium") ? "secondary" : "outline"
                            } className={
                              row.probability?.toLowerCase().includes("very high") ? "bg-green-500/20 text-green-400" :
                              row.probability?.toLowerCase().includes("high") && !row.probability?.toLowerCase().includes("very") ? "bg-emerald-500/20 text-emerald-400" :
                              "bg-yellow-500/20 text-yellow-400"
                            }>
                              {row.probability}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 15: If You Had to Trade Only One */}
          {topTrade && (
            <section>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                If You Had to Trade Only One
              </h2>
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-4 space-y-3">
                  <p className="text-lg font-bold text-primary">{topTrade.pair}</p>
                  <p className="text-sm">Because it combines:</p>
                  <ul className="list-disc list-inside text-sm space-y-0.5">
                    {topTrade.reasoning?.map((r: string, i: number) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                  <p className="text-sm font-medium">{topTrade.conclusion}</p>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Section 16: Next Central Bank Meetings */}
          {nextMeetingsSchedule && nextMeetingsSchedule.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Next Central Bank Meetings (Chronological Order)
              </h2>
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-semibold">Date</th>
                        <th className="text-left p-3 font-semibold">Central Bank</th>
                        <th className="text-left p-3 font-semibold">Meeting Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nextMeetingsSchedule.map((row: any, idx: number) => (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="p-3 font-medium">{row.date}</td>
                          <td className="p-3">{row.bank}</td>
                          <td className="p-3">{row.meetingType}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </section>
          )}
        </>
      )}
    </div>
  );
}
