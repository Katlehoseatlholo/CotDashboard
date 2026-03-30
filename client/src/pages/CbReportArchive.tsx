import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, Building2, Calendar, ArrowRight, TrendingUp, TrendingDown, AlertTriangle, Target, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function CbReportArchive() {
  const [, navigate] = useLocation();
  const { data: archive, isLoading } = trpc.cbReport.archive.useQuery();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { data: selectedReport, isLoading: loadingReport } = trpc.cbReport.getById.useQuery(
    { id: selectedId! },
    { enabled: selectedId !== null }
  );
  const [expandedBanks, setExpandedBanks] = useState<Record<number, boolean>>({});

  const toggleBank = (idx: number) => {
    setExpandedBanks(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // If viewing a specific report
  if (selectedId && selectedReport) {
    const banksAnalyzed = selectedReport.banksAnalyzed as any[] | null;
    const summaryTable = selectedReport.summaryTable as any[] | null;
    const currencyRanking = selectedReport.currencyRanking as any[] | null;
    const divergences = selectedReport.divergences as any[] | null;
    const nextMeetingOutlook = selectedReport.nextMeetingOutlook as any | null;
    const macroTheme = selectedReport.macroTheme as any | null;
    const policyStanceSpectrum = selectedReport.policyStanceSpectrum as any[] | null;
    const policyBlocs = selectedReport.policyBlocs as any[] | null;
    const highestProbTrades = selectedReport.highestProbTrades as any[] | null;
    const tradeSetupTiers = selectedReport.tradeSetupTiers as any[] | null;
    const timeHorizonTable = selectedReport.timeHorizonTable as any[] | null;
    const invalidationFactors = selectedReport.invalidationFactors as any[] | null;
    const marketPositioning = selectedReport.marketPositioning as any | null;
    const crossPairRanking = selectedReport.crossPairRanking as any[] | null;
    const topTrade = selectedReport.topTrade as any | null;
    const nextMeetingsSchedule = selectedReport.nextMeetingsSchedule as any[] | null;

    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => { setSelectedId(null); setExpandedBanks({}); }}>
            ← Back to Archive
          </Button>
          <div>
            <h1 className="text-xl font-bold">{selectedReport.reportTitle}</h1>
            <p className="text-sm text-muted-foreground">{selectedReport.reportMonth}</p>
          </div>
        </div>

        {loadingReport ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <>
            {/* Individual Bank Analysis */}
            {banksAnalyzed && banksAnalyzed.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Central Banks That Met This Cycle
                </h2>
                <div className="space-y-3">
                  {banksAnalyzed.map((bank: any, idx: number) => (
                    <Card key={idx} className="overflow-hidden">
                      <button className="w-full text-left" onClick={() => toggleBank(idx)}>
                        <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center">{bank.number}</span>
                            <div>
                              <span className="font-semibold">{bank.bank}</span>
                              <span className="text-muted-foreground ml-2">({bank.currency})</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={bank.tone?.toLowerCase().includes("bullish") ? "default" : bank.tone?.toLowerCase().includes("bearish") ? "destructive" : "secondary"}>{bank.tone}</Badge>
                            <Badge variant="outline">{bank.decision}</Badge>
                            {expandedBanks[idx] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </div>
                        </CardHeader>
                      </button>
                      {expandedBanks[idx] && (
                        <CardContent className="pt-0 px-4 pb-4 space-y-4">
                          <Separator />
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">Before Meeting</h4><ul className="list-disc list-inside text-sm space-y-0.5">{bank.beforeMeeting?.map((item: string, i: number) => <li key={i}>{item}</li>)}</ul></div>
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">Decision</h4><p className="text-sm font-medium">{bank.decision}</p></div>
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">Tone</h4><p className="text-sm font-medium">{bank.tone}</p></div>
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">Why?</h4><ul className="list-disc list-inside text-sm space-y-0.5">{bank.toneExplanation?.map((item: string, i: number) => <li key={i}>{item}</li>)}</ul></div>
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">Forward Guidance</h4><ul className="list-disc list-inside text-sm space-y-0.5">{bank.forwardGuidance?.map((item: string, i: number) => <li key={i}>{item}</li>)}</ul></div>
                          <div><h4 className="text-sm font-semibold text-muted-foreground mb-1">What This Means</h4><ul className="text-sm space-y-0.5">{bank.meaning?.map((item: string, i: number) => <li key={i} className="flex items-start gap-1"><ArrowRight className="h-3 w-3 mt-1 flex-shrink-0 text-primary" /><span>{item}</span></li>)}</ul></div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Summary Table */}
            {summaryTable && summaryTable.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">Summary Table</h2>
                <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/50"><th className="text-left p-3 font-semibold">Central Bank</th><th className="text-left p-3 font-semibold">Decision</th><th className="text-left p-3 font-semibold">Tone</th><th className="text-left p-3 font-semibold">Surprise Level</th></tr></thead><tbody>{summaryTable.map((row: any, idx: number) => (<tr key={idx} className="border-b last:border-0"><td className="p-3 font-medium">{row.bank}</td><td className="p-3">{row.decision}</td><td className="p-3"><Badge variant={row.tone?.toLowerCase().includes("bullish") ? "default" : row.tone?.toLowerCase().includes("bearish") ? "destructive" : "secondary"} className="text-xs">{row.tone}</Badge></td><td className="p-3"><Badge variant={row.surpriseLevel === "High" ? "destructive" : row.surpriseLevel === "Medium" ? "default" : "secondary"} className="text-xs">{row.surpriseLevel}</Badge></td></tr>))}</tbody></table></div></CardContent></Card>
              </section>
            )}

            {/* Currency Ranking */}
            {currencyRanking && currencyRanking.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">Currency Ranking Based on Meetings</h2>
                <div className="space-y-2">
                  {currencyRanking.map((item: any) => (
                    <Card key={item.rank}><CardContent className="p-3 flex items-center gap-3"><span className={`text-lg font-bold w-8 text-center ${item.rank <= 2 ? "text-green-400" : item.rank >= 6 ? "text-red-400" : "text-yellow-400"}`}>{item.rank}</span><div><span className="font-semibold">{item.currency}</span><span className="text-muted-foreground text-sm ml-2">– {item.reasoning}</span></div></CardContent></Card>
                  ))}
                </div>
              </section>
            )}

            {/* Divergences */}
            {divergences && divergences.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">The Biggest Divergences</h2>
                <div className="grid gap-3 md:grid-cols-3">
                  {divergences.map((div: any, idx: number) => (
                    <Card key={idx}><CardHeader className="pb-2"><CardTitle className="text-sm">Divergence #{idx + 1}: {div.title}</CardTitle></CardHeader><CardContent className="space-y-2"><ul className="list-disc list-inside text-sm space-y-0.5">{div.points?.map((p: string, i: number) => <li key={i}>{p}</li>)}</ul><div className="flex items-center gap-1 text-sm font-medium text-primary"><ArrowRight className="h-3 w-3" />{div.implication}</div></CardContent></Card>
                  ))}
                </div>
              </section>
            )}

            {/* Highest-Probability Trades */}
            {highestProbTrades && highestProbTrades.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">Highest-Probability Trades</h2>
                <div className="space-y-4">
                  {highestProbTrades.map((trade: any) => (
                    <Card key={trade.rank} className="overflow-hidden">
                      <CardHeader className="pb-2 bg-muted/30">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm">{trade.rank}) {trade.name}</CardTitle>
                          <Badge variant={trade.direction === "LONG" ? "default" : "destructive"}>{trade.direction}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 space-y-3">
                        <div><h4 className="text-xs font-semibold text-muted-foreground mb-1">Why Institutions Like It</h4><ul className="list-disc list-inside text-sm space-y-0.5">{trade.whyInstitutionsLikeIt?.map((item: string, i: number) => <li key={i}>{item}</li>)}</ul></div>
                        <div><h4 className="text-xs font-semibold text-muted-foreground mb-1">Trade Logic</h4><p className="text-sm">{trade.tradeLogic}</p></div>
                        <div><h4 className="text-xs font-semibold text-muted-foreground mb-1">Hedge-Fund Positioning</h4><p className="text-sm">{trade.hedgeFundBehavior}</p></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Cross-Pair Probability Ranking */}
            {crossPairRanking && crossPairRanking.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">Cross-Pair Probability Ranking</h2>
                <Card><CardContent className="p-0"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/50"><th className="text-left p-3 font-semibold">Rank</th><th className="text-left p-3 font-semibold">Pair</th><th className="text-left p-3 font-semibold">Probability</th></tr></thead><tbody>{crossPairRanking.map((row: any) => (<tr key={row.rank} className="border-b last:border-0"><td className="p-3 font-bold">{row.rank}</td><td className="p-3 font-medium">{row.pair}</td><td className="p-3"><Badge variant="secondary">{row.probability}</Badge></td></tr>))}</tbody></table></CardContent></Card>
              </section>
            )}

            {/* Top Trade */}
            {topTrade && (
              <section>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Target className="h-5 w-5 text-primary" /> If You Had to Trade Only One</h2>
                <Card className="border-primary/30 bg-primary/5"><CardContent className="p-4 space-y-3"><p className="text-lg font-bold text-primary">{topTrade.pair}</p><ul className="list-disc list-inside text-sm space-y-0.5">{topTrade.reasoning?.map((r: string, i: number) => <li key={i}>{r}</li>)}</ul><p className="text-sm font-medium">{topTrade.conclusion}</p></CardContent></Card>
              </section>
            )}

            {/* Next Meetings */}
            {nextMeetingsSchedule && (nextMeetingsSchedule as any[]).length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" /> Next Central Bank Meetings</h2>
                <Card><CardContent className="p-0"><table className="w-full text-sm"><thead><tr className="border-b bg-muted/50"><th className="text-left p-3 font-semibold">Date</th><th className="text-left p-3 font-semibold">Central Bank</th><th className="text-left p-3 font-semibold">Meeting Type</th></tr></thead><tbody>{(nextMeetingsSchedule as any[]).map((row: any, idx: number) => (<tr key={idx} className="border-b last:border-0"><td className="p-3 font-medium">{row.date}</td><td className="p-3">{row.bank}</td><td className="p-3">{row.meetingType}</td></tr>))}</tbody></table></CardContent></Card>
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  // Archive list view
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CB Report Archive</h1>
        <p className="text-muted-foreground text-sm mt-1">Previous Central Banks Institutional Reports</p>
      </div>

      {!archive || archive.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No archived CB reports yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {archive.map((item) => (
            <Card key={item.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setSelectedId(item.id)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{item.reportTitle}</p>
                    <p className="text-sm text-muted-foreground">{item.reportMonth}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={item.status === "complete" ? "default" : item.status === "error" ? "destructive" : "secondary"}>
                    {item.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
