import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2, Clock, BookOpen, LayoutDashboard, FileText, Landmark, Building2, Layers, TrendingUp, Activity, BarChart3, Calendar, Target, Database, GraduationCap, ChevronRight } from "lucide-react";
import { Link } from "wouter";

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-6 w-6" />,
  FileText: <FileText className="h-6 w-6" />,
  Landmark: <Landmark className="h-6 w-6" />,
  Building2: <Building2 className="h-6 w-6" />,
  Layers: <Layers className="h-6 w-6" />,
  TrendingUp: <TrendingUp className="h-6 w-6" />,
  Activity: <Activity className="h-6 w-6" />,
  BarChart3: <BarChart3 className="h-6 w-6" />,
  Calendar: <Calendar className="h-6 w-6" />,
  Target: <Target className="h-6 w-6" />,
  Database: <Database className="h-6 w-6" />,
};

const CATEGORY_COLORS: Record<string, string> = {
  "getting-started": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "reports": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "analysis-tools": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "advanced": "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const CATEGORY_LABELS: Record<string, string> = {
  "getting-started": "Getting Started",
  "reports": "Reports",
  "analysis-tools": "Analysis Tools",
  "advanced": "Advanced Topics",
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "getting-started": "Learn the basics of the platform and how to use it in your daily trading routine",
  "reports": "Understand the analysis reports — COT, Central Banks, and Pair Report Cards",
  "analysis-tools": "Master the trading analysis tools — bias signals, sentiment, and fundamentals",
  "advanced": "Deep dives into methodology, seasonality, and high-probability trade strategies",
};

export default function Academy() {
  const { data: documents, isLoading } = trpc.academy.listDocuments.useQuery();

  const groupedDocs = documents?.reduce((acc, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {} as Record<string, typeof documents>);

  const categoryOrder = ["getting-started", "reports", "analysis-tools", "advanced"];

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20">
            <GraduationCap className="h-8 w-8 text-amber-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Academy</h1>
            <p className="text-muted-foreground mt-1">
              Learn how to use every tool on this platform for institutional-level trading analysis
            </p>
          </div>
        </div>

        {/* Stats Bar */}
        {documents && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-2xl font-bold text-white">{documents.length}</p>
                  <p className="text-xs text-muted-foreground">Documents</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Clock className="h-5 w-5 text-emerald-400" />
                <div>
                  <p className="text-2xl font-bold text-white">
                    {documents.reduce((sum, d) => sum + d.estimatedReadTime, 0)} min
                  </p>
                  <p className="text-xs text-muted-foreground">Total Reading</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Layers className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-2xl font-bold text-white">
                    {documents.reduce((sum, d) => sum + d.sectionCount, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Sections</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Target className="h-5 w-5 text-purple-400" />
                <div>
                  <p className="text-2xl font-bold text-white">4</p>
                  <p className="text-xs text-muted-foreground">Categories</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {/* Document Categories */}
        {groupedDocs && categoryOrder.map((category) => {
          const docs = groupedDocs[category];
          if (!docs) return null;

          return (
            <div key={category} className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={`${CATEGORY_COLORS[category]} px-3 py-1 text-sm font-medium`}>
                  {CATEGORY_LABELS[category]}
                </Badge>
                <Separator className="flex-1" />
              </div>
              <p className="text-sm text-muted-foreground">{CATEGORY_DESCRIPTIONS[category]}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {docs.map((doc) => (
                  <Link key={doc.slug} href={`/academy/${doc.slug}`}>
                    <Card className="bg-card/50 border-border/50 hover:border-primary/30 hover:bg-card/80 transition-all cursor-pointer group h-full">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                              {ICON_MAP[doc.icon] || <BookOpen className="h-6 w-6" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-base text-white group-hover:text-primary transition-colors">
                                {doc.title}
                              </CardTitle>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {doc.subtitle}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {doc.estimatedReadTime} min read
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5" />
                            {doc.sectionCount} sections
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
