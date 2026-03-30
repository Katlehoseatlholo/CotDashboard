import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, TrendingUp, TrendingDown, Zap } from "lucide-react";
import { useState, useMemo } from "react";

/**
 * Signal Correlation Matrix - Visualize relationships between currency pairs
 * Helps identify portfolio redundancy and hedging opportunities
 */

interface CorrelationPair {
  pair1: string;
  pair2: string;
  correlation: number; // -1 to 1
  strength: "very_strong" | "strong" | "moderate" | "weak" | "very_weak";
  direction: "positive" | "negative";
  sampleSize: number;
}

export default function SignalCorrelation() {
  // Mock correlation data
  const [correlations] = useState<CorrelationPair[]>([
    { pair1: "EUR", pair2: "GBP", correlation: 0.85, strength: "very_strong", direction: "positive", sampleSize: 24 },
    { pair1: "EUR", pair2: "USD", correlation: -0.72, strength: "strong", direction: "negative", sampleSize: 24 },
    { pair1: "GBP", pair2: "USD", correlation: -0.68, strength: "strong", direction: "negative", sampleSize: 24 },
    { pair1: "USD", pair2: "JPY", correlation: 0.55, strength: "moderate", direction: "positive", sampleSize: 20 },
    { pair1: "EUR", pair2: "JPY", correlation: -0.42, strength: "moderate", direction: "negative", sampleSize: 20 },
    { pair1: "AUD", pair2: "NZD", correlation: 0.78, strength: "strong", direction: "positive", sampleSize: 18 },
    { pair1: "AUD", pair2: "USD", correlation: -0.35, strength: "weak", direction: "negative", sampleSize: 18 },
    { pair1: "CAD", pair2: "USD", correlation: 0.28, strength: "weak", direction: "positive", sampleSize: 16 },
    { pair1: "CHF", pair2: "USD", correlation: -0.15, strength: "very_weak", direction: "negative", sampleSize: 14 },
    { pair1: "SEK", pair2: "EUR", correlation: 0.32, strength: "weak", direction: "positive", sampleSize: 12 },
  ]);

  const [filterType, setFilterType] = useState<"all" | "positive" | "negative">("all");
  const [sortBy, setSortBy] = useState<"correlation" | "strength">("correlation");

  const filteredAndSorted = useMemo(() => {
    let filtered = correlations;

    if (filterType === "positive") {
      filtered = filtered.filter(c => c.direction === "positive");
    } else if (filterType === "negative") {
      filtered = filtered.filter(c => c.direction === "negative");
    }

    if (sortBy === "correlation") {
      filtered.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
    } else {
      const strengthOrder = { very_strong: 5, strong: 4, moderate: 3, weak: 2, very_weak: 1 };
      filtered.sort(
        (a, b) => strengthOrder[b.strength as keyof typeof strengthOrder] - strengthOrder[a.strength as keyof typeof strengthOrder]
      );
    }

    return filtered;
  }, [correlations, filterType, sortBy]);

  const getCorrelationColor = (correlation: number) => {
    const absCorr = Math.abs(correlation);
    if (absCorr >= 0.9) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    if (absCorr >= 0.7) return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    if (absCorr >= 0.5) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    if (absCorr >= 0.3) return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  };

  const getStrengthBadge = (strength: string) => {
    switch (strength) {
      case "very_strong":
        return "Very Strong";
      case "strong":
        return "Strong";
      case "moderate":
        return "Moderate";
      case "weak":
        return "Weak";
      case "very_weak":
        return "Very Weak";
      default:
        return strength;
    }
  };

  // Calculate statistics
  const stats = {
    totalPairs: correlations.length,
    strongPositive: correlations.filter(c => c.direction === "positive" && c.strength === "strong").length,
    strongNegative: correlations.filter(c => c.direction === "negative" && c.strength === "strong").length,
    avgCorrelation: Math.round((correlations.reduce((sum, c) => sum + c.correlation, 0) / correlations.length) * 1000) / 1000,
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Zap className="w-8 h-8 text-primary" />
            Signal Correlation Matrix
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Analyze relationships between currency pairs to identify portfolio redundancy and hedging opportunities
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Total Pairs</div>
              <div className="text-2xl font-bold text-foreground">{stats.totalPairs}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Strong Positive</div>
              <div className="text-2xl font-bold text-emerald-400 flex items-center gap-1">
                {stats.strongPositive}
                <TrendingUp className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Strong Negative</div>
              <div className="text-2xl font-bold text-red-400 flex items-center gap-1">
                {stats.strongNegative}
                <TrendingDown className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground mb-1">Avg Correlation</div>
              <div className="text-2xl font-bold text-foreground">{stats.avgCorrelation}</div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-3">
          <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Correlations</SelectItem>
              <SelectItem value="positive">Positive Only</SelectItem>
              <SelectItem value="negative">Negative Only</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="correlation">Sort by Correlation</SelectItem>
              <SelectItem value="strength">Sort by Strength</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Correlation List */}
        <div className="space-y-3">
          {filteredAndSorted.map((pair, idx) => (
            <Card key={idx} className="border-l-4 border-l-primary">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  {/* Pair Names */}
                  <div className="flex items-center gap-3 flex-1 min-w-fit">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-sm font-semibold">
                        {pair.pair1}USD
                      </Badge>
                      <span className="text-muted-foreground">↔</span>
                      <Badge variant="outline" className="text-sm font-semibold">
                        {pair.pair2}USD
                      </Badge>
                    </div>
                  </div>

                  {/* Correlation Value */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Correlation</div>
                      <div className={`text-lg font-bold ${pair.direction === "positive" ? "text-emerald-400" : "text-red-400"}`}>
                        {pair.correlation > 0 ? "+" : ""}{pair.correlation.toFixed(2)}
                      </div>
                    </div>

                    {/* Strength Badge */}
                    <Badge className={`border ${getCorrelationColor(pair.correlation)}`}>
                      {getStrengthBadge(pair.strength)}
                    </Badge>

                    {/* Direction Icon */}
                    <div className="w-8 h-8 flex items-center justify-center">
                      {pair.direction === "positive" ? (
                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                  </div>

                  {/* Sample Size */}
                  <div className="text-xs text-muted-foreground">
                    n={pair.sampleSize}
                  </div>
                </div>

                {/* Visualization Bar */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${pair.direction === "positive" ? "bg-emerald-500" : "bg-red-500"}`}
                      style={{ width: `${Math.abs(pair.correlation) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">
                    {Math.round(Math.abs(pair.correlation) * 100)}%
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Portfolio Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-3">
              <div className="text-emerald-400">✓</div>
              <div>
                <div className="font-semibold text-foreground">Strong Positive Correlation</div>
                <div className="text-xs text-muted-foreground">
                  EUR and GBP move together (0.85). Avoid holding both simultaneously to reduce redundancy.
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-red-400">✓</div>
              <div>
                <div className="font-semibold text-foreground">Strong Negative Correlation</div>
                <div className="text-xs text-muted-foreground">
                  EUR and USD move opposite (-0.72). Excellent for hedging strategies and portfolio diversification.
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-blue-400">i</div>
              <div>
                <div className="font-semibold text-foreground">Commodity Currencies</div>
                <div className="text-xs text-muted-foreground">
                  AUD and NZD show strong positive correlation (0.78). Consider as a single trade with different risk profiles.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
