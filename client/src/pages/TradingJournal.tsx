import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  BookOpen, Plus, Upload, TrendingUp, TrendingDown, DollarSign,
  Calendar, BarChart3, Target, AlertCircle, ChevronLeft, ChevronRight,
  Trash2, Edit3, X, CheckCircle, Clock, Settings
} from "lucide-react";

// ─── Helpers ───
function fmt(cents: number | null | undefined, currency = "USD") {
  if (cents == null) return "--";
  const val = cents / 100;
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(val);
}

function fmtPct(val: number) {
  return `${val >= 0 ? "+" : ""}${val.toFixed(1)}%`;
}

const PAIRS = [
  "EURUSD","GBPUSD","USDJPY","USDCHF","AUDUSD","NZDUSD","USDCAD",
  "EURGBP","EURJPY","EURCHF","EURAUD","EURCAD","EURNZD",
  "GBPJPY","GBPCHF","GBPAUD","GBPCAD","GBPNZD",
  "AUDJPY","AUDCAD","AUDNZD","AUDCHF","CADJPY","CADCHF","NZDJPY","NZDCHF",
];

// ─── Account Setup Dialog ───
function AccountSetupDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "", broker: "", accountNumber: "", currency: "USD",
    initialBalance: "", platform: "MT4" as const,
  });
  const utils = trpc.useUtils();
  const createAccount = trpc.journal.createAccount.useMutation({
    onSuccess: () => {
      utils.journal.getAccounts.invalidate();
      setOpen(false);
      onCreated();
      toast.success("Trading account created successfully.");
    },
    onError: (e) => toast.error(`Error: ${e.message}`),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1"><Plus className="w-4 h-4" /> Add Account</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Add Trading Account</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label>Account Name *</Label>
            <Input placeholder="e.g. My MT4 Live" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Broker</Label>
              <Input placeholder="e.g. XM, FXCM" value={form.broker} onChange={e => setForm(f => ({ ...f, broker: e.target.value }))} />
            </div>
            <div><Label>Account #</Label>
              <Input placeholder="12345678" value={form.accountNumber} onChange={e => setForm(f => ({ ...f, accountNumber: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Platform</Label>
              <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["MT4","MT5","cTrader","TradingView","Manual"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Currency</Label>
              <Select value={form.currency} onValueChange={v => setForm(f => ({ ...f, currency: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["USD","EUR","GBP","ZAR","AUD","CAD"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Starting Balance ({form.currency})</Label>
            <Input type="number" placeholder="10000" value={form.initialBalance} onChange={e => setForm(f => ({ ...f, initialBalance: e.target.value }))} />
          </div>
          <Button className="w-full" disabled={!form.name || createAccount.isPending}
            onClick={() => createAccount.mutate({ ...form, initialBalance: parseFloat(form.initialBalance) || 0 })}>
            {createAccount.isPending ? "Creating..." : "Create Account"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Trade Dialog ───
function AddTradeDialog({ accountId, onAdded }: { accountId: number; onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const utils = trpc.useUtils();
  const now = new Date();
  const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [form, setForm] = useState({
    pair: "EURUSD", direction: "BUY" as "BUY" | "SELL",
    lotSize: "0.01", entryPrice: "", exitPrice: "", stopLoss: "", takeProfit: "",
    openTime: localNow, closeTime: "", profitLoss: "", pips: "",
    riskAmount: "", riskPercent: "", riskRewardRatio: "",
    status: "closed" as "open" | "closed", strategy: "", setup: "", notes: "",
  });

  const addTrade = trpc.journal.addTrade.useMutation({
    onSuccess: () => {
      utils.journal.getTrades.invalidate();
      utils.journal.getStats.invalidate();
      setOpen(false);
      onAdded();
      toast.success(`${form.pair} ${form.direction} trade recorded.`);
    },
    onError: (e) => toast.error(`Error: ${e.message}`),
  });

  const handleSubmit = () => {
    addTrade.mutate({
      accountId,
      pair: form.pair,
      direction: form.direction,
      lotSize: form.lotSize,
      entryPrice: form.entryPrice,
      exitPrice: form.exitPrice || undefined,
      stopLoss: form.stopLoss || undefined,
      takeProfit: form.takeProfit || undefined,
      openTime: new Date(form.openTime).toISOString(),
      closeTime: form.closeTime ? new Date(form.closeTime).toISOString() : undefined,
      profitLoss: form.profitLoss ? parseFloat(form.profitLoss) : undefined,
      pips: form.pips || undefined,
      riskAmount: form.riskAmount ? parseFloat(form.riskAmount) : undefined,
      riskPercent: form.riskPercent || undefined,
      riskRewardRatio: form.riskRewardRatio || undefined,
      status: form.status,
      strategy: form.strategy || undefined,
      setup: form.setup || undefined,
      notes: form.notes || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1"><Plus className="w-4 h-4" /> Add Trade</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Record Trade</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {/* Pair & Direction */}
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Pair *</Label>
              <Select value={form.pair} onValueChange={v => setForm(f => ({ ...f, pair: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PAIRS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Direction *</Label>
              <Select value={form.direction} onValueChange={v => setForm(f => ({ ...f, direction: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">BUY (Long)</SelectItem>
                  <SelectItem value="SELL">SELL (Short)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Lot Size *</Label>
              <Input placeholder="0.01" value={form.lotSize} onChange={e => setForm(f => ({ ...f, lotSize: e.target.value }))} />
            </div>
          </div>
          {/* Prices */}
          <div className="grid grid-cols-4 gap-3">
            <div><Label>Entry Price *</Label>
              <Input placeholder="1.08500" value={form.entryPrice} onChange={e => setForm(f => ({ ...f, entryPrice: e.target.value }))} />
            </div>
            <div><Label>Exit Price</Label>
              <Input placeholder="1.09000" value={form.exitPrice} onChange={e => setForm(f => ({ ...f, exitPrice: e.target.value }))} />
            </div>
            <div><Label>Stop Loss</Label>
              <Input placeholder="1.08000" value={form.stopLoss} onChange={e => setForm(f => ({ ...f, stopLoss: e.target.value }))} />
            </div>
            <div><Label>Take Profit</Label>
              <Input placeholder="1.09500" value={form.takeProfit} onChange={e => setForm(f => ({ ...f, takeProfit: e.target.value }))} />
            </div>
          </div>
          {/* Times */}
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Open Time *</Label>
              <Input type="datetime-local" value={form.openTime} onChange={e => setForm(f => ({ ...f, openTime: e.target.value }))} />
            </div>
            <div><Label>Close Time</Label>
              <Input type="datetime-local" value={form.closeTime} onChange={e => setForm(f => ({ ...f, closeTime: e.target.value }))} />
            </div>
          </div>
          {/* P&L */}
          <div className="grid grid-cols-4 gap-3">
            <div><Label>P&L ($)</Label>
              <Input type="number" placeholder="50.00" value={form.profitLoss} onChange={e => setForm(f => ({ ...f, profitLoss: e.target.value }))} />
            </div>
            <div><Label>Pips</Label>
              <Input placeholder="+50" value={form.pips} onChange={e => setForm(f => ({ ...f, pips: e.target.value }))} />
            </div>
            <div><Label>Risk ($)</Label>
              <Input type="number" placeholder="100" value={form.riskAmount} onChange={e => setForm(f => ({ ...f, riskAmount: e.target.value }))} />
            </div>
            <div><Label>R:R Ratio</Label>
              <Input placeholder="1:2" value={form.riskRewardRatio} onChange={e => setForm(f => ({ ...f, riskRewardRatio: e.target.value }))} />
            </div>
          </div>
          {/* Status & Strategy */}
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Strategy</Label>
              <Input placeholder="COT Divergence" value={form.strategy} onChange={e => setForm(f => ({ ...f, strategy: e.target.value }))} />
            </div>
            <div><Label>Setup</Label>
              <Input placeholder="Breakout, Pullback..." value={form.setup} onChange={e => setForm(f => ({ ...f, setup: e.target.value }))} />
            </div>
          </div>
          <div><Label>Notes</Label>
            <Textarea placeholder="Trade rationale, market context, lessons learned..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} />
          </div>
          <Button className="w-full" disabled={!form.pair || !form.entryPrice || !form.lotSize || addTrade.isPending} onClick={handleSubmit}>
            {addTrade.isPending ? "Saving..." : "Save Trade"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── MT4/MT5 Import Dialog ───
function ImportDialog({ accountId, onImported }: { accountId: number; onImported: () => void }) {
  const [open, setOpen] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [platform, setPlatform] = useState<"MT4" | "MT5">("MT4");
  const fileRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();

  const importMutation = trpc.journal.importMT4CSV.useMutation({
    onSuccess: (res) => {
      utils.journal.getTrades.invalidate();
      utils.journal.getStats.invalidate();
      setOpen(false);
      onImported();
      toast.success(`Imported ${res.imported} trades. ${res.skipped} rows skipped.`);
    },
    onError: (e) => toast.error(`Import failed: ${e.message}`),
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(ev.target?.result as string || "");
    reader.readAsText(file);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1"><Upload className="w-4 h-4" /> Import MT4/MT5</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Import MT4/MT5 Trade History</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground space-y-2">
            <p className="font-medium text-foreground">How to export from MT4/MT5:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Open MT4/MT5 → Account History tab</li>
              <li>Right-click → Save as Report (Detailed)</li>
              <li>Open the HTML file, select all, copy the table</li>
              <li>Paste into a text editor, save as .txt or .csv</li>
              <li>Upload the file below</li>
            </ol>
          </div>
          <div><Label>Platform</Label>
            <Select value={platform} onValueChange={v => setPlatform(v as "MT4" | "MT5")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="MT4">MetaTrader 4 (MT4)</SelectItem>
                <SelectItem value="MT5">MetaTrader 5 (MT5)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Upload File (.csv, .txt)</Label>
            <input ref={fileRef} type="file" accept=".csv,.txt,.tsv" className="hidden" onChange={handleFile} />
            <Button variant="outline" className="w-full mt-1" onClick={() => fileRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" /> Choose File
            </Button>
          </div>
          {csvText && (
            <div className="bg-muted/30 rounded p-2 text-xs text-muted-foreground font-mono max-h-32 overflow-auto">
              {csvText.slice(0, 500)}...
            </div>
          )}
          <Button className="w-full" disabled={!csvText || importMutation.isPending}
            onClick={() => importMutation.mutate({ accountId, csvData: csvText, platform })}>
            {importMutation.isPending ? "Importing..." : `Import ${platform} Trades`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Calendar View ───
function CalendarView({ trades }: { trades: any[] }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Group trades by date
  const tradesByDate = useMemo(() => {
    const map: Record<string, { pl: number; count: number; wins: number }> = {};
    for (const t of trades) {
      if (t.status !== "closed") continue;
      const date = new Date(t.openTime).toISOString().slice(0, 10);
      if (!map[date]) map[date] = { pl: 0, count: 0, wins: 0 };
      map[date].pl += (t.profitLoss || 0) / 100;
      map[date].count++;
      if ((t.profitLoss || 0) > 0) map[date].wins++;
    }
    return map;
  }, [trades]);

  const monthLabel = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const today = new Date().toISOString().slice(0, 10);

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthPL = Object.entries(tradesByDate)
    .filter(([d]) => d.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`))
    .reduce((sum, [, v]) => sum + v.pl, 0);

  return (
    <Card>
      <CardHeader className="py-3 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" /> Monthly Calendar
            <span className={`text-xs font-normal ml-2 ${monthPL >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {monthPL >= 0 ? "+" : ""}${monthPL.toFixed(2)} this month
            </span>
          </CardTitle>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} className="p-1 hover:bg-muted rounded">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium min-w-[140px] text-center">{monthLabel}</span>
            <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} className="p-1 hover:bg-muted rounded">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
            <div key={d} className="text-center text-xs text-muted-foreground font-medium py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`empty-${i}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const dayData = tradesByDate[dateStr];
            const isToday = dateStr === today;
            let cellClass = "rounded-lg p-1 min-h-[52px] text-xs relative ";
            if (dayData) {
              cellClass += dayData.pl >= 0
                ? "bg-emerald-500/20 border border-emerald-500/40 "
                : "bg-red-500/20 border border-red-500/40 ";
            } else {
              cellClass += "bg-muted/20 border border-transparent ";
            }
            if (isToday) cellClass += "ring-1 ring-primary ";

            return (
              <div key={dateStr} className={cellClass}>
                <div className={`font-semibold mb-0.5 ${isToday ? "text-primary" : "text-foreground"}`}>{day}</div>
                {dayData && (
                  <>
                    <div className={`font-bold text-xs ${dayData.pl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {dayData.pl >= 0 ? "+" : ""}${Math.abs(dayData.pl).toFixed(0)}
                    </div>
                    <div className="text-muted-foreground text-[10px]">{dayData.count} trade{dayData.count > 1 ? "s" : ""}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Stats Cards ───
function StatsCards({ stats }: { stats: any }) {
  if (!stats) return null;
  const cards = [
    { label: "Total P&L", value: `${stats.totalPL >= 0 ? "+" : ""}$${Math.abs(stats.totalPL).toFixed(2)}`, color: stats.totalPL >= 0 ? "text-emerald-400" : "text-red-400", icon: DollarSign },
    { label: "Win Rate", value: `${stats.winRate}%`, color: stats.winRate >= 50 ? "text-emerald-400" : "text-red-400", icon: Target },
    { label: "Total Trades", value: stats.total, color: "text-foreground", icon: BarChart3 },
    { label: "Profit Factor", value: stats.profitFactor.toFixed(2), color: stats.profitFactor >= 1 ? "text-emerald-400" : "text-red-400", icon: TrendingUp },
    { label: "Avg Win", value: `$${stats.avgWin.toFixed(2)}`, color: "text-emerald-400", icon: TrendingUp },
    { label: "Avg Loss", value: `-$${stats.avgLoss.toFixed(2)}`, color: "text-red-400", icon: TrendingDown },
    { label: "Open Trades", value: stats.open, color: "text-yellow-400", icon: Clock },
    { label: "Closed Trades", value: stats.closed, color: "text-foreground", icon: CheckCircle },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map(c => (
        <Card key={c.label}>
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">{c.label}</span>
              <c.icon className="w-3 h-3 text-muted-foreground" />
            </div>
            <div className={`text-lg font-bold ${c.color}`}>{c.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Monthly P&L Chart (simple bar chart using CSS) ───
function MonthlyChart({ monthly }: { monthly: Array<{ month: string; pl: number; trades: number }> }) {
  if (!monthly || monthly.length === 0) return null;
  const maxAbs = Math.max(...monthly.map(m => Math.abs(m.pl)), 1);

  return (
    <Card>
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" /> Monthly P&L
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-end gap-2 h-40">
          {monthly.slice(-12).map(m => {
            const pct = (Math.abs(m.pl) / maxAbs) * 100;
            const isPos = m.pl >= 0;
            return (
              <div key={m.month} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                <div className="text-xs font-mono text-center" style={{ color: isPos ? "#34d399" : "#f87171" }}>
                  {isPos ? "+" : ""}{m.pl >= 1000 || m.pl <= -1000 ? `$${(m.pl / 1000).toFixed(1)}k` : `$${m.pl.toFixed(0)}`}
                </div>
                <div className="w-full flex items-end justify-center h-28">
                  <div
                    className={`w-full rounded-t-sm transition-all ${isPos ? "bg-emerald-500/70" : "bg-red-500/70"}`}
                    style={{ height: `${Math.max(pct, 2)}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground truncate w-full text-center">
                  {m.month.slice(5)}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Trade Row ───
function TradeRow({ trade, onDelete }: { trade: any; onDelete: (id: number) => void }) {
  const pl = trade.profitLoss != null ? trade.profitLoss / 100 : null;
  const isWin = pl != null && pl > 0;
  const isLoss = pl != null && pl < 0;

  return (
    <tr className="border-t border-border/50 hover:bg-muted/20 transition-colors text-sm">
      <td className="px-3 py-2 text-xs text-muted-foreground font-mono">
        {new Date(trade.openTime).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
      </td>
      <td className="px-3 py-2 font-semibold">{trade.pair}</td>
      <td className="px-3 py-2">
        <Badge className={trade.direction === "BUY" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
          {trade.direction}
        </Badge>
      </td>
      <td className="px-3 py-2 text-xs font-mono">{trade.lotSize}</td>
      <td className="px-3 py-2 text-xs font-mono">{trade.entryPrice}</td>
      <td className="px-3 py-2 text-xs font-mono">{trade.exitPrice || "--"}</td>
      <td className="px-3 py-2 text-xs font-mono">{trade.pips || "--"}</td>
      <td className={`px-3 py-2 text-xs font-bold font-mono ${isWin ? "text-emerald-400" : isLoss ? "text-red-400" : "text-muted-foreground"}`}>
        {pl != null ? `${pl >= 0 ? "+" : ""}$${Math.abs(pl).toFixed(2)}` : "--"}
      </td>
      <td className="px-3 py-2">
        <Badge variant="outline" className={`text-xs ${trade.status === "open" ? "border-yellow-500/50 text-yellow-400" : trade.status === "closed" ? "border-muted text-muted-foreground" : "border-red-500/50 text-red-400"}`}>
          {trade.status}
        </Badge>
      </td>
      <td className="px-3 py-2 text-xs text-muted-foreground max-w-[120px] truncate">{trade.strategy || "--"}</td>
      <td className="px-3 py-2">
        <button onClick={() => onDelete(trade.id)} className="text-muted-foreground hover:text-red-400 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </td>
    </tr>
  );
}

// ─── Main Component ───
export default function TradingJournal() {
  const utils = trpc.useUtils();
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);

  const { data: accounts = [], isLoading: accountsLoading } = trpc.journal.getAccounts.useQuery();
  const activeAccountId = selectedAccountId ?? accounts[0]?.id;

  const { data: trades = [] } = trpc.journal.getTrades.useQuery(
    { accountId: activeAccountId },
    { enabled: !!activeAccountId }
  );

  const { data: stats } = trpc.journal.getStats.useQuery(
    { accountId: activeAccountId },
    { enabled: !!activeAccountId }
  );

  const deleteTrade = trpc.journal.deleteTrade.useMutation({
    onSuccess: () => {
      utils.journal.getTrades.invalidate();
      utils.journal.getStats.invalidate();
      toast.success("Trade deleted.");
    },
  });

  const activeAccount = accounts.find(a => a.id === activeAccountId);

  if (accountsLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (accounts.length === 0) {
    return (
      <DashboardLayout>
        <div className="p-6 max-w-lg mx-auto">
          <div className="text-center space-y-4 py-16">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-bold">Start Your Trading Journal</h2>
            <p className="text-muted-foreground">Create a trading account to begin tracking your trades, P&L, and performance metrics.</p>
            <AccountSetupDialog onCreated={() => {}} />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary" />
              Trading Journal
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track trades, analyze performance, import from MT4/MT5
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <AccountSetupDialog onCreated={() => {}} />
            {activeAccountId && (
              <>
                <AddTradeDialog accountId={activeAccountId} onAdded={() => {}} />
                <ImportDialog accountId={activeAccountId} onImported={() => {}} />
              </>
            )}
          </div>
        </div>

        {/* Account Selector */}
        <div className="flex gap-2 flex-wrap">
          {accounts.map(acc => (
            <button
              key={acc.id}
              onClick={() => setSelectedAccountId(acc.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                acc.id === activeAccountId
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <span className="font-semibold">{acc.name}</span>
              <span className="ml-2 text-xs opacity-70">{acc.platform}</span>
              {acc.broker && <span className="ml-1 text-xs opacity-60">· {acc.broker}</span>}
            </button>
          ))}
        </div>

        {/* Account Balance Info */}
        {activeAccount && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground bg-muted/20 rounded-lg px-4 py-2">
            <span>Starting: <strong className="text-foreground">{fmt(activeAccount.initialBalance, activeAccount.currency)}</strong></span>
            <span>·</span>
            <span>Platform: <strong className="text-foreground">{activeAccount.platform}</strong></span>
            {activeAccount.broker && <><span>·</span><span>Broker: <strong className="text-foreground">{activeAccount.broker}</strong></span></>}
            {activeAccount.accountNumber && <><span>·</span><span>Account: <strong className="text-foreground">#{activeAccount.accountNumber}</strong></span></>}
            {stats && stats.totalPL !== 0 && (
              <>
                <span>·</span>
                <span>Net P&L: <strong className={stats.totalPL >= 0 ? "text-emerald-400" : "text-red-400"}>
                  {stats.totalPL >= 0 ? "+" : ""}${Math.abs(stats.totalPL).toFixed(2)}
                </strong></span>
              </>
            )}
          </div>
        )}

        {/* Stats */}
        {stats && <StatsCards stats={stats} />}

        {/* Main Tabs */}
        <Tabs defaultValue="calendar">
          <TabsList>
            <TabsTrigger value="calendar">Calendar View</TabsTrigger>
            <TabsTrigger value="trades">Trade List</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="mt-4">
            <CalendarView trades={trades} />
          </TabsContent>

          <TabsContent value="trades" className="mt-4">
            <Card>
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm font-semibold">
                  Trade History ({trades.length} trades)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {trades.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-3">
                    <AlertCircle className="w-8 h-8" />
                    <p>No trades yet. Add a trade manually or import from MT4/MT5.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/30">
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Date</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Pair</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Dir</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Lots</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Entry</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Exit</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Pips</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">P&L</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Status</th>
                          <th className="text-left px-3 py-2 text-xs text-muted-foreground font-medium">Strategy</th>
                          <th className="px-3 py-2" />
                        </tr>
                      </thead>
                      <tbody>
                        {trades.map(t => (
                          <TradeRow key={t.id} trade={t} onDelete={(id) => deleteTrade.mutate({ id })} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-4 space-y-4">
            {stats && <MonthlyChart monthly={stats.monthly} />}
            {stats && stats.byPair.length > 0 && (
              <Card>
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-sm font-semibold">Performance by Pair</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-4 py-2 text-xs text-muted-foreground font-medium">Pair</th>
                        <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Trades</th>
                        <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Win Rate</th>
                        <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Total P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.byPair.map((p: any) => (
                        <tr key={p.pair} className="border-t border-border/50 hover:bg-muted/20">
                          <td className="px-4 py-2 font-semibold">{p.pair}</td>
                          <td className="px-4 py-2 text-right text-muted-foreground">{p.trades}</td>
                          <td className="px-4 py-2 text-right">
                            <span className={p.trades > 0 && p.wins / p.trades >= 0.5 ? "text-emerald-400" : "text-red-400"}>
                              {p.trades > 0 ? Math.round((p.wins / p.trades) * 100) : 0}%
                            </span>
                          </td>
                          <td className={`px-4 py-2 text-right font-bold font-mono ${p.pl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                            {p.pl >= 0 ? "+" : ""}${Math.abs(p.pl).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}
            {(!stats || stats.closed === 0) && (
              <Card>
                <CardContent className="flex items-center justify-center h-40 text-muted-foreground">
                  No closed trades to analyze yet.
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
