import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Grid3X3, Clock, RefreshCw, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function getCorrelationColor(value: number): string {
  if (value >= 0.8) return "bg-emerald-600 text-white";
  if (value >= 0.5) return "bg-emerald-500/70 text-white";
  if (value >= 0.2) return "bg-emerald-400/40 text-foreground";
  if (value > -0.2) return "bg-muted text-muted-foreground";
  if (value > -0.5) return "bg-red-400/40 text-foreground";
  if (value > -0.8) return "bg-red-500/70 text-white";
  return "bg-red-600 text-white";
}

export default function CorrelationHeatmap() {
  const { data, isLoading, refetch, dataUpdatedAt } = trpc.correlation.get.useQuery(undefined, {
    staleTime: 1000 * 60 * 30, // 30 min cache - correlation data doesn't change fast
  });

  const pairs = data?.pairs || [];
  const matrix = data?.matrix || [];

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Grid3X3 className="w-6 h-6 text-primary" />
              Correlation Heatmap
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              3-month rolling correlation matrix for 26 currency pairs (computed from live Yahoo Finance data)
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
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh
            </button>
          </div>
        </div>

        {/* Legend */}
        <Card>
          <CardContent className="py-3 px-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="text-muted-foreground font-medium flex items-center gap-1">
                <Info className="w-3 h-3" /> Correlation Scale:
              </span>
              {[
                { label: "Strong +", range: "0.8 to 1.0", cls: "bg-emerald-600 text-white" },
                { label: "Moderate +", range: "0.5 to 0.8", cls: "bg-emerald-500/70 text-white" },
                { label: "Weak +", range: "0.2 to 0.5", cls: "bg-emerald-400/40 text-foreground" },
                { label: "Neutral", range: "-0.2 to 0.2", cls: "bg-muted text-muted-foreground" },
                { label: "Weak -", range: "-0.5 to -0.2", cls: "bg-red-400/40 text-foreground" },
                { label: "Moderate -", range: "-0.8 to -0.5", cls: "bg-red-500/70 text-white" },
                { label: "Strong -", range: "-1.0 to -0.8", cls: "bg-red-600 text-white" },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${item.cls}`}>{item.label}</span>
                  <span className="text-muted-foreground">({item.range})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Heatmap */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : pairs.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-40 text-muted-foreground">
              No correlation data available. Data is fetched live from Yahoo Finance.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-semibold">
                {pairs.length} × {pairs.length} Correlation Matrix (3-Month Rolling)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-auto">
              <div className="min-w-max">
                <table className="text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-card px-3 py-2 text-left text-muted-foreground font-medium border-b border-r border-border min-w-[80px]">
                        Pair
                      </th>
                      {pairs.map(pair => (
                        <th key={pair} className="px-1 py-2 text-center font-medium text-muted-foreground border-b border-border min-w-[56px]">
                          <span className="writing-mode-vertical" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", display: "inline-block", fontSize: "10px" }}>
                            {pair}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map((rowPair, i) => (
                      <tr key={rowPair} className="hover:bg-muted/10">
                        <td className="sticky left-0 z-10 bg-card px-3 py-1 font-semibold text-foreground border-r border-border text-xs">
                          {rowPair}
                        </td>
                        {pairs.map((colPair, j) => {
                          const val = matrix[i]?.[j] ?? 0;
                          const colorCls = getCorrelationColor(val);
                          return (
                            <Tooltip key={colPair}>
                              <TooltipTrigger asChild>
                                <td className={`px-1 py-1 text-center font-mono cursor-default transition-opacity hover:opacity-80 ${colorCls}`}
                                  style={{ fontSize: "10px", minWidth: "56px" }}>
                                  {i === j ? "1.00" : val.toFixed(2)}
                                </td>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs font-semibold">{rowPair} vs {colPair}</p>
                                <p className="text-xs">Correlation: <strong>{val.toFixed(3)}</strong></p>
                                <p className="text-xs text-muted-foreground">
                                  {Math.abs(val) >= 0.8 ? "Very strong" : Math.abs(val) >= 0.5 ? "Moderate" : Math.abs(val) >= 0.2 ? "Weak" : "No"} {val >= 0 ? "positive" : "negative"} correlation
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Interpretation Guide */}
        <Card>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm font-semibold">How to Use the Correlation Heatmap</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p><strong className="text-foreground">Positive correlation (green):</strong> Pairs move in the same direction. Avoid taking the same directional trade on two highly correlated pairs — you're doubling your risk exposure.</p>
            <p><strong className="text-foreground">Negative correlation (red):</strong> Pairs move in opposite directions. Use this to hedge positions or confirm a macro theme (e.g., if EURUSD is bullish and USDCHF is bearish, both confirm USD weakness).</p>
            <p><strong className="text-foreground">Neutral (grey):</strong> No meaningful relationship. These pairs can be traded independently without correlation risk.</p>
            <p><strong className="text-foreground">Trading tip:</strong> When building a portfolio of trades, select pairs with low or negative correlation to diversify risk. Never hold more than 2-3 highly correlated positions simultaneously.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
