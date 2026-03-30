import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, BarChart3, Globe, AlertCircle, Clock, Zap } from "lucide-react";
import { useState, useMemo } from "react";

/**
 * Master Dashboard - Unified view of all financial analysis data
 * Aggregates COT rankings, CB stance, economic events, and signals
 */

interface CurrencyData {
  symbol: string;
  cotRank: number; // 1-10
  cbStance: "Hawkish" | "Neutral" | "Dovish";
  cbRate: number;
  upcomingEvents: number;
  activeSignals: number;
  signalWinRate: number;
  trend: "bullish" | "bearish" | "neutral";
}

export default function MasterDashboard() {
  // Mock data - in production this would come from the backend
  const [currencies] = useState<CurrencyData[]>([
    {
      symbol: "EUR",
      cotRank: 2,
      cbStance: "Hawkish",
      cbRate: 4.25,
      upcomingEvents: 3,
      activeSignals: 2,
      signalWinRate: 68,
      trend: "bullish",
    },
    {
      symbol: "GBP",
      cotRank: 4,
      cbStance: "Neutral",
      cbRate: 5.25,
      upcomingEvents: 1,
      activeSignals: 1,
      signalWinRate: 62,
      trend: "neutral",
    },
    {
      symbol: "JPY",
      cotRank: 8,
      cbStance: "Dovish",
      cbRate: 0.5,
      upcomingEvents: 2,
      activeSignals: 0,
      signalWinRate: 0,
      trend: "bearish",
    },
    {
      symbol: "USD",
      cotRank: 1,
      cbStance: "Hawkish",
      cbRate: 5.5,
      upcomingEvents: 4,
      activeSignals: 3,
      signalWinRate: 71,
      trend: "bullish",
    },
    {
      symbol: "AUD",
      cotRank: 6,
      cbStance: "Neutral",
      cbRate: 4.35,
      upcomingEvents: 2,
      activeSignals: 1,
      signalWinRate: 55,
      trend: "neutral",
    },
    {
      symbol: "CAD",
      cotRank: 5,
      cbStance: "Dovish",
      cbRate: 5.0,
      upcomingEvents: 1,
      activeSignals: 0,
      signalWinRate: 0,
      trend: "bearish",
    },
  ]);

  const [sortBy, setSortBy] = useState<"cotRank" | "signalWinRate" | "upcomingEvents">("cotRank");

  const sortedCurrencies = useMemo(() => {
    const sorted = [...currencies];
    if (sortBy === "cotRank") {
      sorted.sort((a, b) => a.cotRank - b.cotRank);
    } else if (sortBy === "signalWinRate") {
      sorted.sort((a, b) => b.signalWinRate - a.signalWinRate);
    } else if (sortBy === "upcomingEvents") {
      sorted.sort((a, b) => b.upcomingEvents - a.upcomingEvents);
    }
    return sorted;
  }, [currencies, sortBy]);

  const getCBStanceColor = (stance: string) => {
    switch (stance) {
      case "Hawkish":
        return "bg-red-500/20 text-red-400";
      case "Dovish":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-yellow-500/20 text-yellow-400";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "bullish":
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
      case "bearish":
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <BarChart3 className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "bullish":
        return "text-emerald-400";
      case "bearish":
        return "text-red-400";
      default:
        return "text-yellow-400";
    }
  };

  // Calculate overall metrics
  const totalSignals = currencies.reduce((sum, c) => sum + c.activeSignals, 0);
  const avgWinRate = Math.round(
    currencies.reduce((sum, c) => sum + c.signalWinRate, 0) / currencies.filter(c => c.activeSignals > 0).length
  );
  const totalUpcomingEvents = currencies.reduce((sum, c) => sum + c.upcomingEvents, 0);
  const bullishCount = currencies.filter(c => c.trend === "bullish").length;
  const bearishCount = currencies.filter(c => c.trend === "bearish").length;

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Globe className="w-8 h-8 text-primary" />
            Master Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Unified view of COT rankings, Central Bank stance, economic events, and trading signals
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Active Signals</div>
              <div className="text-2xl font-bold text-foreground">{totalSignals}</div>
              <div className="text-xs text-blue-400 mt-1">Across {currencies.filter(c => c.activeSignals > 0).length} pairs</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Avg Win Rate</div>
              <div className="text-2xl font-bold text-emerald-400">{avgWinRate}%</div>
              <Progress value={avgWinRate} className="mt-2 h-1" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Upcoming Events</div>
              <div className="text-2xl font-bold text-foreground">{totalUpcomingEvents}</div>
              <div className="text-xs text-yellow-400 mt-1">Next 7 days</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Market Sentiment</div>
              <div className="flex gap-2 mt-2">
                <div className="text-center flex-1">
                  <div className="text-lg font-bold text-emerald-400">{bullishCount}</div>
                  <div className="text-xs text-muted-foreground">Bullish</div>
                </div>
                <div className="text-center flex-1">
                  <div className="text-lg font-bold text-red-400">{bearishCount}</div>
                  <div className="text-xs text-muted-foreground">Bearish</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sort Controls */}
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy("cotRank")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              sortBy === "cotRank"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Sort by COT Rank
          </button>
          <button
            onClick={() => setSortBy("signalWinRate")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              sortBy === "signalWinRate"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Sort by Win Rate
          </button>
          <button
            onClick={() => setSortBy("upcomingEvents")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              sortBy === "upcomingEvents"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            Sort by Events
          </button>
        </div>

        {/* Currency Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedCurrencies.map(currency => (
            <Card key={currency.symbol} className="border-l-4 border-l-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{currency.symbol}USD</CardTitle>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(currency.trend)}
                    <Badge className={getTrendColor(currency.trend) + " bg-transparent border"}>
                      {currency.trend.charAt(0).toUpperCase() + currency.trend.slice(1)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* COT Ranking */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">COT Ranking</span>
                    <span className="text-sm font-bold text-foreground">{currency.cotRank}/10</span>
                  </div>
                  <Progress value={(currency.cotRank / 10) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">
                    {currency.cotRank <= 3 ? "Strong bullish" : currency.cotRank <= 7 ? "Neutral" : "Strong bearish"}
                  </p>
                </div>

                {/* Central Bank Data */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">CB Stance</span>
                    <Badge className={getCBStanceColor(currency.cbStance)}>{currency.cbStance}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Current Rate</span>
                    <span className="text-sm font-semibold text-foreground">{currency.cbRate}%</span>
                  </div>
                </div>

                {/* Signals */}
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      Active Signals
                    </span>
                    <span className="text-sm font-bold text-blue-400">{currency.activeSignals}</span>
                  </div>
                  {currency.activeSignals > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Win Rate</span>
                      <span className={`text-sm font-semibold ${currency.signalWinRate >= 60 ? "text-emerald-400" : "text-yellow-400"}`}>
                        {currency.signalWinRate}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Upcoming Events */}
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Upcoming Events
                  </span>
                  <Badge variant="outline" className={currency.upcomingEvents > 2 ? "text-orange-400" : "text-muted-foreground"}>
                    {currency.upcomingEvents}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Insights Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Key Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-3">
              <div className="text-emerald-400">✓</div>
              <div>
                <div className="font-semibold text-foreground">Strong USD Positioning</div>
                <div className="text-xs text-muted-foreground">USD ranks #1 in COT with hawkish CB stance and 3 active signals</div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-yellow-400">!</div>
              <div>
                <div className="font-semibold text-foreground">JPY Weakness Confirmed</div>
                <div className="text-xs text-muted-foreground">Dovish BOJ stance aligns with COT bearish ranking (8/10)</div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-blue-400">i</div>
              <div>
                <div className="font-semibold text-foreground">Economic Event Concentration</div>
                <div className="text-xs text-muted-foreground">4 USD events scheduled - high volatility expected next week</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
