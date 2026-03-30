import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, BarChart3 } from "lucide-react";
import { toast } from "sonner";

export default function Fundamentals() {
  const { user } = useAuth();
  const fundQuery = trpc.fundamentals.get.useQuery();
  const isAdmin = user?.role === "admin";

  const seedFund = trpc.fundamentals.seed.useMutation({
    onSuccess: () => {
      toast.success("Fundamentals data updated!");
      fundQuery.refetch();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  if (fundQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const data = (fundQuery.data || []) as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Currency Fundamentals Scorecard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compare macro fundamentals across major currencies
          </p>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={() => seedFund.mutate()} disabled={seedFund.isPending}>
            {seedFund.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            Update Data
          </Button>
        )}
      </div>

      {data.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Fundamentals Data</h3>
            <p className="text-sm text-muted-foreground mt-2">
              {isAdmin ? 'Click "Update Data" to seed fundamentals information.' : "Waiting for admin to update data."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Overall Scores */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {data.sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).map((item: any) => {
              const score = item.overallScore || 0;
              const color = score >= 70 ? "text-[oklch(0.72_0.19_142)]" : score >= 50 ? "text-[oklch(0.75_0.15_80)]" : "text-[oklch(0.65_0.22_25)]";
              return (
                <Card key={item.currency} className="text-center">
                  <CardContent className="pt-4 pb-4">
                    <div className="text-lg font-bold">{item.currency}</div>
                    <div className={`text-3xl font-mono font-bold mt-1 ${color}`}>{score}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">Overall Score</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Detailed Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detailed Fundamentals Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-3 px-3 font-semibold">Currency</th>
                      <th className="text-right py-3 px-3 font-semibold">Trade Balance</th>
                      <th className="text-right py-3 px-3 font-semibold">Current Account</th>
                      <th className="text-right py-3 px-3 font-semibold">Debt/GDP</th>
                      <th className="text-right py-3 px-3 font-semibold">GDP Growth</th>
                      <th className="text-right py-3 px-3 font-semibold">Inflation</th>
                      <th className="text-right py-3 px-3 font-semibold">Employment</th>
                      <th className="text-right py-3 px-3 font-semibold">FDI Score</th>
                      <th className="text-right py-3 px-3 font-semibold">Overall</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).map((item: any) => {
                      const score = item.overallScore || 0;
                      const scoreColor = score >= 70 ? "text-[oklch(0.72_0.19_142)]" : score >= 50 ? "text-[oklch(0.75_0.15_80)]" : "text-[oklch(0.65_0.22_25)]";
                      return (
                        <tr key={item.currency} className="border-b border-border/30 hover:bg-secondary/30">
                          <td className="py-3 px-3 font-bold text-base">{item.currency}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.tradeBalance}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.currentAccount}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.debtToGdp}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.gdpGrowth}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.inflation}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.employmentRate}</td>
                          <td className="py-3 px-3 text-right font-mono">{item.fdiScore}</td>
                          <td className={`py-3 px-3 text-right font-mono font-bold ${scoreColor}`}>{score}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Individual Currency Cards */}
          <h2 className="text-lg font-semibold">Currency Profiles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).map((item: any) => {
              const score = item.overallScore || 0;
              const borderColor = score >= 70 ? "border-l-[oklch(0.72_0.19_142)]" : score >= 50 ? "border-l-[oklch(0.75_0.15_80)]" : "border-l-[oklch(0.65_0.22_25)]";
              return (
                <Card key={item.currency} className={`border-l-4 ${borderColor}`}>
                  <CardContent className="pt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">{item.currency}</span>
                      <span className={`text-xl font-mono font-bold ${score >= 70 ? "text-[oklch(0.72_0.19_142)]" : score >= 50 ? "text-[oklch(0.75_0.15_80)]" : "text-[oklch(0.65_0.22_25)]"}`}>
                        {score}
                      </span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between"><span className="text-muted-foreground">Trade Balance</span><span className="font-mono">{item.tradeBalance}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Current Account</span><span className="font-mono">{item.currentAccount}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Debt/GDP</span><span className="font-mono">{item.debtToGdp}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">GDP Growth</span><span className="font-mono">{item.gdpGrowth}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Inflation</span><span className="font-mono">{item.inflation}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Employment</span><span className="font-mono">{item.employmentRate}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">FDI Score</span><span className="font-mono">{item.fdiScore}</span></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
