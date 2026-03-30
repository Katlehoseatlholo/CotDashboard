import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, Landmark, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function CentralBanks() {
  const { user } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const banksQuery = trpc.centralBank.get.useQuery(undefined, {
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
  const isAdmin = user?.role === "admin";

  const seedBanks = trpc.centralBank.seed.useMutation({
    onSuccess: (data) => {
      toast.success(`Central bank data updated! (${data.count} banks refreshed)`);
      banksQuery.refetch();
      setIsRefreshing(false);
    },
    onError: (err) => {
      toast.error(`Update failed: ${err.message}`);
      setIsRefreshing(false);
    },
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (isAdmin) {
      seedBanks.mutate();
    } else {
      banksQuery.refetch().finally(() => setIsRefreshing(false));
    }
  };

  if (banksQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Fetching live central bank data...</span>
      </div>
    );
  }

  if (banksQuery.error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="text-muted-foreground">Failed to load central bank data.</p>
        <Button variant="outline" onClick={() => banksQuery.refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Try Again
        </Button>
      </div>
    );
  }

  const banks = banksQuery.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Central Bank Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor central bank stances, rates, and upcoming meetings
          </p>
        </div>
        <Button size="sm" onClick={handleRefresh} disabled={isRefreshing || seedBanks.isPending}>
          {(isRefreshing || seedBanks.isPending) ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          {isAdmin ? "Update Data" : "Refresh"}
        </Button>
      </div>

      {banks.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/30 rounded-lg px-3 py-2">
          <Clock className="h-3 w-3" />
          <span>Live data from Yahoo Finance 2Y yields + curated meeting schedules. Data refreshes on page load.</span>
        </div>
      )}

      {banks.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Landmark className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Central Bank Data</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Click "Update Data" to load central bank information.
            </p>
            <Button className="mt-4" onClick={handleRefresh} disabled={isRefreshing}>
              {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Load Data
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banks.map((bank: any) => {
            const probs = (bank.rateProbabilities || {}) as Record<string, number>;
            const stanceLower = (bank.stance || "").toLowerCase();
            const stanceColor = stanceLower.includes("bullish")
              ? "text-[oklch(0.72_0.19_142)]"
              : stanceLower.includes("bearish")
              ? "text-[oklch(0.65_0.22_25)]"
              : "text-[oklch(0.75_0.15_80)]";

            return (
              <Card key={bank.bank} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Landmark className="h-4 w-4 text-primary" />
                      {bank.bank}
                      <span className="text-xs text-muted-foreground font-normal">({bank.currency})</span>
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-lg px-3 py-1">
                      {bank.currentRate}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Stance</div>
                      <div className={`text-sm font-semibold mt-1 ${stanceColor}`}>{bank.stance}</div>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Next Meeting</div>
                      <div className="text-sm font-semibold mt-1">{bank.nextMeeting}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Rate Probabilities</div>
                    <div className="flex gap-2 flex-wrap">
                      {Object.entries(probs).map(([key, val]) => (
                        <div key={key} className="bg-secondary/30 rounded px-2 py-1 text-center">
                          <div className="text-[10px] text-muted-foreground capitalize">{key.replace(/([0-9]+)/, " $1")}</div>
                          <div className="text-sm font-mono font-bold">{val}%</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-border/30 pt-3">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Last Change</div>
                    <div className="text-sm mt-1">{bank.lastChange}</div>
                  </div>
                  {bank.dataSource && (
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {bank.dataSource}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
