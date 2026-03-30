import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Clock, BookOpen, ArrowLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Link, useParams } from "wouter";
import { Streamdown } from "streamdown";
import { useState, useMemo, useEffect } from "react";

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

export default function AcademyDocument() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const { data: doc, isLoading, error } = trpc.academy.getDocument.useQuery(
    { slug },
    { enabled: !!slug }
  );
  const { data: allDocs } = trpc.academy.listDocuments.useQuery();

  const [activeSection, setActiveSection] = useState(0);
  const [tocOpen, setTocOpen] = useState(true);

  // Find next and previous documents
  const navigation = useMemo(() => {
    if (!allDocs || !slug) return { prev: null, next: null };
    const idx = allDocs.findIndex(d => d.slug === slug);
    return {
      prev: idx > 0 ? allDocs[idx - 1] : null,
      next: idx < allDocs.length - 1 ? allDocs[idx + 1] : null,
    };
  }, [allDocs, slug]);

  // Reset active section when slug changes
  useEffect(() => {
    setActiveSection(0);
  }, [slug]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !doc) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <p className="text-muted-foreground">Document not found</p>
          <Link href="/academy">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Academy
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/academy" className="hover:text-primary transition-colors">
            Academy
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Badge variant="outline" className={`${CATEGORY_COLORS[doc.category]} text-xs`}>
            {CATEGORY_LABELS[doc.category]}
          </Badge>
          <ChevronRight className="h-4 w-4" />
          <span className="text-white">{doc.title}</span>
        </div>

        <div className="flex gap-8">
          {/* Table of Contents - Sidebar */}
          <div className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-6">
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <button
                    onClick={() => setTocOpen(!tocOpen)}
                    className="flex items-center justify-between w-full text-sm font-medium text-white mb-3"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      Contents
                    </span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${tocOpen ? "" : "-rotate-90"}`} />
                  </button>
                  {tocOpen && (
                    <nav className="space-y-1">
                      {doc.sections.map((section, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setActiveSection(idx);
                            document.getElementById(`section-${idx}`)?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className={`block w-full text-left text-xs py-1.5 px-2 rounded transition-colors ${
                            activeSection === idx
                              ? "bg-primary/10 text-primary font-medium"
                              : "text-muted-foreground hover:text-white hover:bg-muted/50"
                          }`}
                        >
                          {section.heading}
                        </button>
                      ))}
                    </nav>
                  )}

                  <Separator className="my-3" />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {doc.estimatedReadTime} min read
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Document Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">{doc.title}</h1>
              <p className="text-lg text-muted-foreground">{doc.subtitle}</p>
              <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {doc.estimatedReadTime} min read
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {doc.sections.length} sections
                </span>
              </div>
            </div>

            {/* Mobile TOC */}
            <div className="lg:hidden mb-6">
              <Card className="bg-card/50 border-border/50">
                <CardContent className="p-4">
                  <button
                    onClick={() => setTocOpen(!tocOpen)}
                    className="flex items-center justify-between w-full text-sm font-medium text-white"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      Table of Contents
                    </span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${tocOpen ? "" : "-rotate-90"}`} />
                  </button>
                  {tocOpen && (
                    <nav className="mt-3 space-y-1">
                      {doc.sections.map((section, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setActiveSection(idx);
                            document.getElementById(`section-${idx}`)?.scrollIntoView({ behavior: "smooth" });
                            setTocOpen(false);
                          }}
                          className="block w-full text-left text-sm py-1.5 px-2 rounded text-muted-foreground hover:text-white hover:bg-muted/50 transition-colors"
                        >
                          {section.heading}
                        </button>
                      ))}
                    </nav>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sections */}
            <div className="space-y-8">
              {doc.sections.map((section, idx) => (
                <Card
                  key={idx}
                  id={`section-${idx}`}
                  className="bg-card/50 border-border/50 scroll-mt-6"
                >
                  <CardContent className="p-6 md:p-8">
                    <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary text-sm font-bold">
                        {idx + 1}
                      </span>
                      {section.heading}
                    </h2>
                    <div className="prose prose-invert prose-sm max-w-none [&_table]:w-full [&_table]:border-collapse [&_th]:bg-muted/50 [&_th]:text-left [&_th]:p-2 [&_th]:border [&_th]:border-border/50 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-white [&_td]:p-2 [&_td]:border [&_td]:border-border/50 [&_td]:text-xs [&_td]:text-muted-foreground [&_strong]:text-white [&_em]:text-amber-400/80 [&_li]:text-muted-foreground [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_ul]:space-y-1 [&_ol]:space-y-1">
                      <Streamdown>{section.content}</Streamdown>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/50">
              {navigation.prev ? (
                <Link href={`/academy/${navigation.prev.slug}`}>
                  <Button variant="outline" className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    {navigation.prev.title}
                  </Button>
                </Link>
              ) : (
                <div />
              )}
              {navigation.next ? (
                <Link href={`/academy/${navigation.next.slug}`}>
                  <Button variant="outline" className="gap-2">
                    {navigation.next.title}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Link href="/academy">
                  <Button variant="outline" className="gap-2">
                    Back to Academy
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
