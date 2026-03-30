import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Archive, FileText, Calendar } from "lucide-react";
import { useLocation } from "wouter";

export default function ReportArchive() {
  const archiveQuery = trpc.cot.archive.useQuery();
  const [, setLocation] = useLocation();

  if (archiveQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const reports = (archiveQuery.data || []) as any[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Report Archive</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Browse previous COT analysis reports
        </p>
      </div>

      {reports.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Archive className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Archived Reports</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Reports will appear here after they are generated.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report: any) => {
            const statusColor = report.status === "complete"
              ? "bg-[oklch(0.72_0.19_142)]/10 text-[oklch(0.72_0.19_142)]"
              : report.status === "generating"
              ? "bg-[oklch(0.75_0.15_80)]/10 text-[oklch(0.75_0.15_80)]"
              : "bg-[oklch(0.65_0.22_25)]/10 text-[oklch(0.65_0.22_25)]";

            return (
              <Card
                key={report.id}
                className={`cursor-pointer hover:border-primary/50 transition-colors ${report.status !== "complete" ? "opacity-60" : ""}`}
                onClick={() => {
                  if (report.status === "complete") {
                    setLocation(`/cot-report/${report.id}`);
                  }
                }}
              >
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="font-bold">{report.weekLabel}</span>
                    </div>
                    <Badge className={statusColor}>
                      {report.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Report Date: {report.reportDate}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Generated: {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
