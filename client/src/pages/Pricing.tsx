import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Lock, Zap, Crown, Users } from "lucide-react";
import { toast } from "sonner";

const PLANS = [
  {
    name: "Free",
    price: "R0",
    period: "forever",
    description: "Basic access for getting started",
    badge: null,
    icon: <Users className="w-5 h-5" />,
    features: [
      "Dashboard overview",
      "COT Report (latest only)",
      "Market Sentiment",
      "Academy (all documents)",
      "Email support",
    ],
    locked: [
      "CB Institutional Report",
      "Pair Report Cards (26 pairs)",
      "Signal History & Track Record",
      "Economic Calendar",
      "Correlation Heatmap",
      "Report Archives",
    ],
    cta: "Current Plan",
    ctaDisabled: true,
    highlight: false,
  },
  {
    name: "Pro",
    price: "R299",
    period: "per month",
    description: "Full access for serious traders",
    badge: "Most Popular",
    icon: <Zap className="w-5 h-5" />,
    features: [
      "Everything in Free",
      "CB Institutional Report (weekly)",
      "Pair Report Cards (all 26 pairs)",
      "Signal History & Track Record",
      "Economic Calendar",
      "Correlation Heatmap",
      "Full Report Archives",
      "Trade Alert Notifications",
      "Priority support",
    ],
    locked: [],
    cta: "Coming Soon",
    ctaDisabled: true,
    highlight: true,
  },
  {
    name: "Team",
    price: "R799",
    period: "per month",
    description: "For trading desks and groups",
    badge: null,
    icon: <Crown className="w-5 h-5" />,
    features: [
      "Everything in Pro",
      "Up to 5 team members",
      "Custom pair watchlist",
      "Dedicated account manager",
      "Custom report branding",
      "API access (coming soon)",
    ],
    locked: [],
    cta: "Coming Soon",
    ctaDisabled: true,
    highlight: false,
  },
];

export default function Pricing() {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold text-foreground">Subscription Plans</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Choose the plan that fits your trading needs. All plans include admin-verified access for security.
          </p>
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full px-4 py-2 text-sm font-medium">
            <Lock className="w-4 h-4" />
            Payments powered by Ozow — launching soon for South African traders
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PLANS.map(plan => (
            <Card
              key={plan.name}
              className={`relative flex flex-col ${
                plan.highlight
                  ? "border-primary shadow-lg shadow-primary/10 bg-primary/5"
                  : "border-border"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold">
                    {plan.badge}
                  </Badge>
                </div>
              )}
              <CardHeader className="pb-4">
                <div className={`flex items-center gap-2 mb-2 ${plan.highlight ? "text-primary" : "text-muted-foreground"}`}>
                  {plan.icon}
                  <span className="text-sm font-medium">{plan.name}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">/{plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-4">
                <div className="space-y-2">
                  {plan.features.map(feature => (
                    <div key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </div>
                  ))}
                  {plan.locked.map(feature => (
                    <div key={feature} className="flex items-start gap-2 text-sm opacity-40">
                      <Lock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                      <span className="text-muted-foreground line-through">{feature}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto pt-4">
                  <Button
                    className="w-full"
                    variant={plan.highlight ? "default" : "outline"}
                    disabled={plan.ctaDisabled}
                    onClick={() => toast.info("Payment processing coming soon. We are integrating Ozow for South African payments.")}
                  >
                    {plan.cta}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Note */}
        <div className="max-w-2xl mx-auto">
          <Card className="bg-muted/30">
            <CardContent className="py-4 px-5 text-sm text-muted-foreground text-center space-y-1">
              <p><strong className="text-foreground">Current users:</strong> You have full free access while we finalize payment integration.</p>
              <p>Ozow integration (supporting South African bank accounts and instant EFT) is coming soon. You will be notified before any billing begins.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
