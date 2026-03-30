import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Zap, Globe, CheckCircle, Lock, Clock, BarChart3, TrendingUp, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

/**
 * Subscription Management - View tier, manage access levels, and timezone settings
 */

interface SubscriptionTier {
  name: "free" | "pro" | "team";
  displayName: string;
  price: string;
  billingPeriod: string;
  description: string;
  features: string[];
  current: boolean;
}

interface FeatureAccess {
  name: string;
  description: string;
  free: boolean;
  pro: boolean;
  team: boolean;
}

export default function SubscriptionManagement() {
  const { user } = useAuth();
  const [currentTier, setCurrentTier] = useState<"free" | "pro" | "team">((user?.subscriptionTier as any) || "free");
  const [timezone, setTimezone] = useState(user?.timezone || "America/New_York");
  const [isSaving, setIsSaving] = useState(false);
  const updateTimezone = trpc.user.updateTimezone.useMutation();

  const tiers: SubscriptionTier[] = [
    {
      name: "free",
      displayName: "Free",
      price: "$0",
      billingPeriod: "Forever",
      description: "Perfect for learning and exploring",
      features: [
        "Economic Calendar",
        "Tier 3 Signals (Educational)",
        "Basic COT Data",
        "Trading Journal",
        "Email Support",
      ],
      current: currentTier === "free",
    },
    {
      name: "pro",
      displayName: "Pro",
      price: "$29",
      billingPeriod: "per month",
      description: "For serious traders",
      features: [
        "Everything in Free +",
        "All Signal Tiers (1-3)",
        "CB Institutional Reports",
        "Pair Report Cards",
        "Correlation Heatmap",
        "Signal Alerts & Webhooks",
        "Advanced Analytics",
        "Priority Support",
      ],
      current: currentTier === "pro",
    },
    {
      name: "team",
      displayName: "Team",
      price: "$79",
      billingPeriod: "per month",
      description: "For trading teams",
      features: [
        "Everything in Pro +",
        "Multi-user Accounts (up to 5)",
        "Team Analytics Dashboard",
        "Custom Webhooks",
        "API Access",
        "Dedicated Account Manager",
        "Phone Support",
      ],
      current: currentTier === "team",
    },
  ];

  const features: FeatureAccess[] = [
    {
      name: "Economic Calendar",
      description: "Real-time economic events and forecasts",
      free: true,
      pro: true,
      team: true,
    },
    {
      name: "Tier 3 Signals",
      description: "Educational signals for learning",
      free: true,
      pro: true,
      team: true,
    },
    {
      name: "Tier 1-2 Signals",
      description: "High-probability trading signals",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "CB Institutional Reports",
      description: "Central Bank analysis and forecasts",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "Pair Report Cards",
      description: "Detailed pair analysis and insights",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "Correlation Heatmap",
      description: "Pair relationship analysis",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "Signal Alerts",
      description: "Real-time notifications for signals",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "Trading Journal",
      description: "Track and analyze your trades",
      free: true,
      pro: true,
      team: true,
    },
    {
      name: "COT Archive",
      description: "Historical COT data",
      free: true,
      pro: true,
      team: true,
    },
    {
      name: "Advanced Analytics",
      description: "Win rate, ROI, and performance tracking",
      free: false,
      pro: true,
      team: true,
    },
    {
      name: "API Access",
      description: "Programmatic access to data",
      free: false,
      pro: false,
      team: true,
    },
    {
      name: "Multi-user Accounts",
      description: "Team collaboration features",
      free: false,
      pro: false,
      team: true,
    },
  ];

  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Europe/Tokyo",
    "Asia/Hong_Kong",
    "Asia/Singapore",
    "Australia/Sydney",
    "Pacific/Auckland",
    "UTC",
  ];

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await updateTimezone.mutateAsync({ timezone });
      toast.success("Timezone saved successfully!");
    } catch (error) {
      toast.error("Failed to save timezone");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpgradeTier = (tier: "pro" | "team") => {
    toast.success(`Upgrade to ${tier.charAt(0).toUpperCase() + tier.slice(1)} initiated!`);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Zap className="w-8 h-8 text-primary" />
            Subscription & Settings
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your subscription tier, feature access, and preferences
          </p>
        </div>

        {/* Current Tier Info */}
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Plan</span>
              <Badge className="text-lg px-3 py-1">
                {tiers.find(t => t.name === currentTier)?.displayName}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Renewal Date:</span>
              <span className="font-semibold">{new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-semibold text-emerald-400">Active</span>
            </div>
          </CardContent>
        </Card>

        {/* Tier Comparison */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Subscription Plans</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tiers.map((tier) => (
              <Card key={tier.name} className={tier.current ? "border-primary border-2" : ""}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{tier.displayName}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{tier.description}</p>
                    </div>
                    {tier.current && <Badge>Current</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-3xl font-bold text-foreground">{tier.price}</div>
                    <div className="text-xs text-muted-foreground">{tier.billingPeriod}</div>
                  </div>
                  <ul className="space-y-2">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {!tier.current && (
                    <Button
                      onClick={() => handleUpgradeTier(tier.name as "pro" | "team")}
                      className="w-full"
                      variant={tier.name === "pro" ? "default" : "outline"}
                    >
                      Upgrade
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Feature Access Matrix */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Feature Access by Tier</h2>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 font-semibold">Feature</th>
                      <th className="text-center p-4 font-semibold">Free</th>
                      <th className="text-center p-4 font-semibold">Pro</th>
                      <th className="text-center p-4 font-semibold">Team</th>
                    </tr>
                  </thead>
                  <tbody>
                    {features.map((feature, idx) => (
                      <tr key={idx} className="border-b border-border last:border-b-0">
                        <td className="p-4">
                          <div className="font-medium">{feature.name}</div>
                          <div className="text-xs text-muted-foreground">{feature.description}</div>
                        </td>
                        <td className="text-center p-4">
                          {feature.free ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto" />
                          ) : (
                            <Lock className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>
                        <td className="text-center p-4">
                          {feature.pro ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto" />
                          ) : (
                            <Lock className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>
                        <td className="text-center p-4">
                          {feature.team ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto" />
                          ) : (
                            <Lock className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Preferences */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">User Preferences</h2>
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Timezone Selection */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Timezone
                </Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Used for Economic Calendar and all time displays
                </p>
              </div>

              {/* Data Retention */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Data Retention
                </Label>
                <div className="p-3 bg-muted rounded-md text-sm">
                  {currentTier === "free" && "3 months of historical data"}
                  {currentTier === "pro" && "12 months of historical data"}
                  {currentTier === "team" && "Unlimited historical data"}
                </div>
              </div>

              {/* API Usage (Team only) */}
              {currentTier === "team" && (
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    API Usage
                  </Label>
                  <div className="p-3 bg-muted rounded-md text-sm">
                    <div className="flex justify-between mb-2">
                      <span>Requests this month:</span>
                      <span className="font-semibold">4,250 / 10,000</span>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: "42.5%" }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="flex gap-3">
                <Button onClick={handleSaveSettings} disabled={isSaving} className="flex-1">
                  {isSaving ? "Saving..." : "Save Preferences"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Billing & Support */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-3">
              <div className="text-primary">✓</div>
              <div>
                <div className="font-semibold text-foreground">Billing Questions</div>
                <div className="text-xs text-muted-foreground">
                  Contact support@cotanalyzer.com for billing inquiries
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="text-primary">✓</div>
              <div>
                <div className="font-semibold text-foreground">Upgrade Anytime</div>
                <div className="text-xs text-muted-foreground">
                  Upgrade or downgrade your plan at any time. Changes take effect immediately.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
