import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Calendar, Clock, RefreshCw, AlertTriangle, Minus, TrendingUp } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

// Convert UTC time string to local timezone
function convertUTCToLocal(utcTimeStr: string, userTimezone: string): string {
  try {
    // Parse the UTC time string (format: "HH:mm")
    const [hours, minutes] = utcTimeStr.split(':').map(Number);
    const now = new Date();
    const utcDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hours, minutes, 0));
    
    return utcDate.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: userTimezone,
    });
  } catch (e) {
    return utcTimeStr; // Fallback to original if conversion fails
  }
}

const IMPACT_CONFIG = {
  high: { color: "bg-red-500", label: "High", icon: <AlertTriangle className="w-3 h-3" /> },
  medium: { color: "bg-yellow-500", label: "Medium", icon: <TrendingUp className="w-3 h-3" /> },
  low: { color: "bg-slate-500", label: "Low", icon: <Minus className="w-3 h-3" /> },
};

const CURRENCY_FLAGS: Record<string, string> = {
  USD: "🇺🇸", EUR: "🇪🇺", GBP: "🇬🇧", JPY: "🇯🇵",
  AUD: "🇦🇺", CAD: "🇨🇦", NZD: "🇳🇿", CHF: "🇨🇭",
};

export default function EconomicCalendar() {
  const { user } = useAuth();
  const [userTimezone, setUserTimezone] = useState<string>('UTC');

  useEffect(() => {
    // Get user's timezone from their profile or browser
    if (user?.timezone) {
      setUserTimezone(user.timezone);
    } else {
      // Fallback to browser timezone
      setUserTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [user]);

  const { data: events, isLoading, refetch, dataUpdatedAt, isFetching } = trpc.economicCalendar.get.useQuery(undefined, {
    staleTime: 0, // Always fetch fresh data
    refetchInterval: 1000 * 60 * 30, // Auto-refresh every 30 minutes
  });

  const [filterImpact, setFilterImpact] = useState<"all" | "high" | "medium" | "low">("all");
  const [filterCurrency, setFilterCurrency] = useState<string>("all");

  const currencies = useMemo(() => {
    if (!events) return [];
    return Array.from(new Set(events.map(e => e.currency))).sort();
  }, [events]);

  const grouped = useMemo(() => {
    if (!events) return {};
    const filtered = events.filter(e => {
      if (filterImpact !== "all" && e.impact !== filterImpact) return false;
      if (filterCurrency !== "all" && e.currency !== filterCurrency) return false;
      return true;
    });
    return filtered.reduce((acc: Record<string, typeof filtered>, ev) => {
      if (!acc[ev.date]) acc[ev.date] = [];
      acc[ev.date].push(ev);
      return acc;
    }, {});
  }, [events, filterImpact, filterCurrency]);

  const today = new Date().toISOString().split("T")[0];

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Calendar className="w-6 h-6 text-primary" />
              Economic Calendar
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Live data from ForexFactory — auto-refreshes every 30 minutes • Timezone: {userTimezone}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {dataUpdatedAt && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Updated {new Date(dataUpdatedAt).toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin' : ''}`} />
              {isFetching ? 'Refreshing...' : 'Refresh Now'}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Impact:</span>
            {(["all", "high", "medium", "low"] as const).map(impact => (
              <button
                key={impact}
                onClick={() => setFilterImpact(impact)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterImpact === impact
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {impact.charAt(0).toUpperCase() + impact.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Currency:</span>
            <button
              onClick={() => setFilterCurrency("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filterCurrency === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              All
            </button>
            {currencies.map(cur => (
              <button
                key={cur}
                onClick={() => setFilterCurrency(cur)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterCurrency === cur
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {CURRENCY_FLAGS[cur] || ""} {cur}
              </button>
            ))}
          </div>
        </div>

        {/* Calendar */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-40 text-muted-foreground">
              No events found for the selected filters.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([date, dayEvents]) => {
              const isToday = date === today;
              const dateObj = new Date(date + "T12:00:00");
              const dayLabel = dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

              return (
                <Card key={date} className={isToday ? "border-primary/50 bg-primary/5" : ""}>
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      {isToday && (
                        <Badge className="bg-primary text-primary-foreground text-xs px-2 py-0">TODAY</Badge>
                      )}
                      <span className={isToday ? "text-primary" : "text-foreground"}>{dayLabel}</span>
                      <span className="text-muted-foreground font-normal ml-auto text-xs">
                        {dayEvents.filter(e => e.impact === "high").length} high impact
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-t border-border bg-muted/30">
                            <th className="text-left px-4 py-2 text-xs text-muted-foreground font-medium">Time ({userTimezone})</th>
                            <th className="text-left px-4 py-2 text-xs text-muted-foreground font-medium">Currency</th>
                            <th className="text-left px-4 py-2 text-xs text-muted-foreground font-medium">Event</th>
                            <th className="text-center px-4 py-2 text-xs text-muted-foreground font-medium">Impact</th>
                            <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Previous</th>
                            <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Forecast</th>
                            <th className="text-right px-4 py-2 text-xs text-muted-foreground font-medium">Actual</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dayEvents.map((ev, i) => {
                            const imp = IMPACT_CONFIG[ev.impact];
                            return (
                              <tr key={i} className="border-t border-border/50 hover:bg-muted/20 transition-colors">
                                <td className="px-4 py-3 text-xs text-muted-foreground font-mono" title={`UTC: ${ev.time}`}>{convertUTCToLocal(ev.time, userTimezone)}</td>
                                <td className="px-4 py-3">
                                  <span className="flex items-center gap-1 text-xs font-semibold">
                                    {CURRENCY_FLAGS[ev.currency] || ""} {ev.currency}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm font-medium text-foreground">{ev.event}</td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-xs font-medium ${imp.color}`}>
                                    {imp.icon}
                                    {imp.label}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right text-xs text-muted-foreground font-mono">{ev.previous || "--"}</td>
                                <td className="px-4 py-3 text-right text-xs text-blue-400 font-mono">{ev.forecast || "--"}</td>
                                <td className="px-4 py-3 text-right text-xs font-mono font-bold">
                                  {ev.actual ? (
                                    <span className={ev.actual > ev.forecast ? "text-emerald-400" : "text-red-400"}>
                                      {ev.actual}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">--</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
