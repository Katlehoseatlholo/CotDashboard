import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, TrendingUp, TrendingDown, Target, BarChart3, Trophy, XCircle, Clock, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ALL_PAIRS = [
  "EURUSD","GBPUSD","USDJPY","USDCHF","AUDUSD","NZDUSD","USDCAD",
  "EURGBP","EURJPY","EURCHF","EURAUD","EURCAD","EURNZD",
  "GBPJPY","GBPCHF","GBPAUD","GBPCAD","GBPNZD",
  "AUDJPY","AUDCAD","AUDNZD","AUDCHF","CADJPY","CADCHF","NZDJPY","NZDCHF",
];

function OutcomeBadge({ outcome }: { outcome: string }) {
  const config: Record<string, { cls: string; label: string }> = {
    win: { cls: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", label: "WIN" },
    loss: { cls: "bg-red-500/20 text-red-400 border-red-500/30", label: "LOSS" },
    breakeven: { cls: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", label: "B/E" },
    pending: { cls: "bg-blue-500/20 text-blue-400 border-blue-500/30", label: "OPEN" },
  };
  const c = config[outcome] || config.pending;
  return <Badge variant="outline" className={`text-xs font-bold ${c.cls}`}>{c.label}</Badge>;
}

export default function SignalHistory() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data: stats } = trpc.signals.stats.useQuery();
  const { data: signals, isLoading, refetch } = trpc.signals.list.useQuery();
  const utils = trpc.useUtils();

  const createSignal = trpc.signals.create.useMutation({
    onSuccess: () => { utils.signals.list.invalidate(); utils.signals.stats.invalidate(); toast.success("Signal added"); setAddOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateOutcome = trpc.signals.updateOutcome.useMutation({
    onSuccess: () => { utils.signals.list.invalidate(); utils.signals.stats.invalidate(); toast.success("Outcome updated"); setUpdateId(null); },
    onError: (e) => toast.error(e.message),
  });

  const [addOpen, setAddOpen] = useState(false);
  const [updateId, setUpdateId] = useState<number | null>(null);
  const [form, setForm] = useState({ pair: "EURUSD", direction: "LONG" as "LONG"|"SHORT", tier: "Tier 1" as "Tier 1"|"Tier 2"|"Tier 3", entryPrice: "", targetPrice: "", stopLoss: "", reasoning: "", weekLabel: "" });
  const [outcomeForm, setOutcomeForm] = useState({ actualOutcome: "win" as "win"|"loss"|"breakeven"|"pending", actualClosePrice: "", pipsGained: "" });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" />
              Signal History & Track Record
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Historical signal performance and win rate tracking
            </p>
          </div>
          {isAdmin && (
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Signal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Signal</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Pair</Label>
                      <Select value={form.pair} onValueChange={v => setForm(f => ({ ...f, pair: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{ALL_PAIRS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Direction</Label>
                      <Select value={form.direction} onValueChange={v => setForm(f => ({ ...f, direction: v as "LONG"|"SHORT" }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="LONG">LONG</SelectItem>
                          <SelectItem value="SHORT">SHORT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Tier</Label>
                    <Select value={form.tier} onValueChange={v => setForm(f => ({ ...f, tier: v as "Tier 1"|"Tier 2"|"Tier 3" }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Tier 1">Tier 1 (Highest Conviction)</SelectItem>
                        <SelectItem value="Tier 2">Tier 2 (High Conviction)</SelectItem>
                        <SelectItem value="Tier 3">Tier 3 (Moderate Conviction)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><Label>Entry</Label><Input placeholder="1.0850" value={form.entryPrice} onChange={e => setForm(f => ({ ...f, entryPrice: e.target.value }))} /></div>
                    <div><Label>Target</Label><Input placeholder="1.0950" value={form.targetPrice} onChange={e => setForm(f => ({ ...f, targetPrice: e.target.value }))} /></div>
                    <div><Label>Stop Loss</Label><Input placeholder="1.0780" value={form.stopLoss} onChange={e => setForm(f => ({ ...f, stopLoss: e.target.value }))} /></div>
                  </div>
                  <div><Label>Week Label</Label><Input placeholder="Week of March 24, 2026" value={form.weekLabel} onChange={e => setForm(f => ({ ...f, weekLabel: e.target.value }))} /></div>
                  <div><Label>Reasoning</Label><Input placeholder="COT positioning + CB divergence..." value={form.reasoning} onChange={e => setForm(f => ({ ...f, reasoning: e.target.value }))} /></div>
                  <Button className="w-full" onClick={() => createSignal.mutate(form)} disabled={createSignal.isPending}>
                    {createSignal.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Add Signal
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: "Total Signals", value: stats.total, icon: <BarChart3 className="w-4 h-4" />, cls: "text-foreground" },
              { label: "Win Rate", value: `${stats.winRate}%`, icon: <Trophy className="w-4 h-4" />, cls: stats.winRate >= 60 ? "text-emerald-400" : stats.winRate >= 45 ? "text-yellow-400" : "text-red-400" },
              { label: "Wins", value: stats.byOutcome.win, icon: <TrendingUp className="w-4 h-4" />, cls: "text-emerald-400" },
              { label: "Losses", value: stats.byOutcome.loss, icon: <TrendingDown className="w-4 h-4" />, cls: "text-red-400" },
              { label: "Breakeven", value: stats.byOutcome.breakeven, icon: <Target className="w-4 h-4" />, cls: "text-yellow-400" },
              { label: "Open", value: stats.byOutcome.pending, icon: <Clock className="w-4 h-4" />, cls: "text-blue-400" },
              { label: "Avg Probability", value: `${stats.avgProbability}%`, icon: <TrendingUp className="w-4 h-4" />, cls: stats.avgProbability >= 70 ? "text-emerald-400" : "text-yellow-400" },
            ].map(stat => (
              <Card key={stat.label}>
                <CardContent className="p-4 text-center">
                  <div className={`flex justify-center mb-1 ${stat.cls}`}>{stat.icon}</div>
                  <div className={`text-2xl font-bold ${stat.cls}`}>{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Signal Table */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !signals || signals.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-3">
              <BarChart3 className="w-8 h-8 opacity-30" />
              <p>No signals recorded yet. {isAdmin ? "Add your first signal above." : "Signals will appear here as they are added by the admin."}</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-semibold">Signal History ({signals.length} total)</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      {["Week", "Pair", "Direction", "Tier", "Entry", "Target", "Stop", "Outcome", "Pips", "Reasoning", isAdmin ? "Actions" : ""].filter(Boolean).map(h => (
                        <th key={h} className="px-4 py-2 text-left text-xs text-muted-foreground font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {signals.map(sig => (
                      <tr key={sig.id} className="border-t border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{sig.weekLabel || new Date(sig.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3 font-bold text-foreground">{sig.pair}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={sig.direction === "LONG" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-red-400 border-red-500/30 bg-red-500/10"}>
                            {sig.direction === "LONG" ? "▲ LONG" : "▼ SHORT"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{sig.tier}</td>
                        <td className="px-4 py-3 text-xs font-mono text-foreground">{sig.entryPrice || "--"}</td>
                        <td className="px-4 py-3 text-xs font-mono text-emerald-400">{sig.targetPrice || "--"}</td>
                        <td className="px-4 py-3 text-xs font-mono text-red-400">{sig.stopLoss || "--"}</td>
                        <td className="px-4 py-3"><OutcomeBadge outcome={sig.actualOutcome} /></td>
                        <td className="px-4 py-3 text-xs font-mono font-bold">
                          {sig.pipsGained != null ? (
                            <span className={sig.pipsGained >= 0 ? "text-emerald-400" : "text-red-400"}>
                              {sig.pipsGained >= 0 ? "+" : ""}{sig.pipsGained}
                            </span>
                          ) : "--"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate" title={sig.reasoning || ""}>{sig.reasoning || "--"}</td>
                        {isAdmin && (
                          <td className="px-4 py-3">
                            {sig.actualOutcome === "pending" && (
                              <Dialog open={updateId === sig.id} onOpenChange={open => setUpdateId(open ? sig.id : null)}>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="text-xs h-7">Close</Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Close Signal: {sig.pair} {sig.direction}</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-3">
                                    <div>
                                      <Label>Outcome</Label>
                                      <Select value={outcomeForm.actualOutcome} onValueChange={v => setOutcomeForm(f => ({ ...f, actualOutcome: v as any }))}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="win">Win</SelectItem>
                                          <SelectItem value="loss">Loss</SelectItem>
                                          <SelectItem value="breakeven">Breakeven</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div><Label>Close Price</Label><Input placeholder="1.0950" value={outcomeForm.actualClosePrice} onChange={e => setOutcomeForm(f => ({ ...f, actualClosePrice: e.target.value }))} /></div>
                                    <div><Label>Pips Gained</Label><Input type="number" placeholder="100" value={outcomeForm.pipsGained} onChange={e => setOutcomeForm(f => ({ ...f, pipsGained: e.target.value }))} /></div>
                                    <Button className="w-full" onClick={() => updateOutcome.mutate({ id: sig.id, ...outcomeForm, pipsGained: outcomeForm.pipsGained ? parseInt(outcomeForm.pipsGained) : undefined })} disabled={updateOutcome.isPending}>
                                      {updateOutcome.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                      Update Outcome
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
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
