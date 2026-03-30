import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, AlertTriangle, CheckCircle, Clock, Settings, Trash2, Filter } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

/**
 * Mock alert data - in production, this would come from the backend
 */
interface SignalAlert {
  id: number;
  pair: string;
  direction: "LONG" | "SHORT";
  tier: "Tier 1" | "Tier 2" | "Tier 3";
  probability: number;
  sourceType: "COT" | "CB";
  timestamp: Date;
  status: "active" | "triggered" | "dismissed";
  entryPrice?: number;
  currentPrice?: number;
}

interface AlertSettings {
  enableTier1: boolean;
  enableTier2: boolean;
  enableTier3: boolean;
  enableEmail: boolean;
  enablePushNotification: boolean;
  enableWebhook: boolean;
  webhookUrl?: string;
  minProbability: number;
}

export default function SignalAlerts() {
  const [alerts, setAlerts] = useState<SignalAlert[]>([
    {
      id: 1,
      pair: "EURUSD",
      direction: "LONG",
      tier: "Tier 1",
      probability: 85,
      sourceType: "COT",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: "active",
      entryPrice: 1.0850,
      currentPrice: 1.0865,
    },
    {
      id: 2,
      pair: "GBPUSD",
      direction: "SHORT",
      tier: "Tier 1",
      probability: 82,
      sourceType: "CB",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      status: "triggered",
      entryPrice: 1.2650,
      currentPrice: 1.2580,
    },
    {
      id: 3,
      pair: "USDJPY",
      direction: "LONG",
      tier: "Tier 2",
      probability: 72,
      sourceType: "COT",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      status: "active",
      entryPrice: 150.25,
      currentPrice: 150.40,
    },
  ]);

  const [settings, setSettings] = useState<AlertSettings>({
    enableTier1: true,
    enableTier2: true,
    enableTier3: false,
    enableEmail: true,
    enablePushNotification: true,
    enableWebhook: false,
    minProbability: 70,
  });

  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "triggered" | "dismissed">("all");
  const [filterTier, setFilterTier] = useState<"all" | "Tier 1" | "Tier 2" | "Tier 3">("all");

  // Filter alerts based on settings and user filters
  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      // Apply status filter
      if (filterStatus !== "all" && alert.status !== filterStatus) {
        return false;
      }

      // Apply tier filter
      if (filterTier !== "all" && alert.tier !== filterTier) {
        return false;
      }

      // Apply tier settings
      if (alert.tier === "Tier 1" && !settings.enableTier1) return false;
      if (alert.tier === "Tier 2" && !settings.enableTier2) return false;
      if (alert.tier === "Tier 3" && !settings.enableTier3) return false;

      // Apply probability filter
      if (alert.probability < settings.minProbability) return false;

      return true;
    });
  }, [alerts, settings, filterStatus, filterTier]);

  const handleDismissAlert = (id: number) => {
    setAlerts(alerts.map(a => (a.id === id ? { ...a, status: "dismissed" } : a)));
    toast.success("Alert dismissed");
  };

  const handleDeleteAlert = (id: number) => {
    setAlerts(alerts.filter(a => a.id !== id));
    toast.success("Alert deleted");
  };

  const handleSettingChange = (key: keyof AlertSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "triggered":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "dismissed":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Tier 1":
        return "bg-emerald-500/20 text-emerald-400";
      case "Tier 2":
        return "bg-yellow-500/20 text-yellow-400";
      case "Tier 3":
        return "bg-orange-500/20 text-orange-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getDirectionColor = (direction: string) => {
    return direction === "LONG" ? "text-emerald-400" : "text-red-400";
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "just now";
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              Signal Alerts
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Real-time notifications for high-probability trading signals
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {filteredAlerts.length} Active
            </Badge>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alerts List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <Select value={filterStatus} onValueChange={(v: any) => setFilterStatus(v)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="triggered">Triggered</SelectItem>
                  <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterTier} onValueChange={(v: any) => setFilterTier(v)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="Tier 1">Tier 1</SelectItem>
                  <SelectItem value="Tier 2">Tier 2</SelectItem>
                  <SelectItem value="Tier 3">Tier 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Alerts */}
            {filteredAlerts.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center h-40 text-muted-foreground">
                  <div className="text-center">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No alerts matching your filters</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredAlerts.map(alert => (
                  <Card key={alert.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-lg font-bold text-foreground">{alert.pair}</span>
                            <Badge className={`${getDirectionColor(alert.direction)} bg-transparent border`}>
                              {alert.direction}
                            </Badge>
                            <Badge className={getTierColor(alert.tier)}>{alert.tier}</Badge>
                            <Badge className={`border ${getStatusColor(alert.status)}`}>
                              {alert.status === "active" && <Clock className="w-3 h-3 mr-1" />}
                              {alert.status === "triggered" && <CheckCircle className="w-3 h-3 mr-1" />}
                              {alert.status === "dismissed" && <AlertTriangle className="w-3 h-3 mr-1" />}
                              {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div>
                              <span className="text-muted-foreground">Probability</span>
                              <div className="font-semibold text-foreground">{alert.probability}%</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Source</span>
                              <div className="font-semibold text-foreground">{alert.sourceType}</div>
                            </div>
                            {alert.entryPrice && (
                              <div>
                                <span className="text-muted-foreground">Entry</span>
                                <div className="font-semibold text-foreground">{alert.entryPrice}</div>
                              </div>
                            )}
                            {alert.currentPrice && (
                              <div>
                                <span className="text-muted-foreground">Current</span>
                                <div className={`font-semibold ${alert.currentPrice > (alert.entryPrice || 0) ? "text-emerald-400" : "text-red-400"}`}>
                                  {alert.currentPrice}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(alert.timestamp)}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {alert.status === "active" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDismissAlert(alert.id)}
                              className="text-xs"
                            >
                              Dismiss
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteAlert(alert.id)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Settings Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Alert Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tier Filters */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase">Signal Tiers</h3>
                  <div className="space-y-2">
                    {["Tier 1", "Tier 2", "Tier 3"].map(tier => (
                      <div key={tier} className="flex items-center justify-between">
                        <Label className="text-xs cursor-pointer">{tier}</Label>
                        <Switch
                          checked={settings[`enable${tier.replace(" ", "")}` as keyof AlertSettings] as boolean}
                          onCheckedChange={(checked) =>
                            handleSettingChange(`enable${tier.replace(" ", "")}` as keyof AlertSettings, checked)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Probability Filter */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">Min Probability</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={settings.minProbability}
                      onChange={(e) => handleSettingChange("minProbability", parseInt(e.target.value))}
                      className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-foreground w-8">{settings.minProbability}%</span>
                  </div>
                </div>

                {/* Notification Channels */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase">Notifications</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs cursor-pointer">Email</Label>
                      <Switch
                        checked={settings.enableEmail}
                        onCheckedChange={(checked) => handleSettingChange("enableEmail", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs cursor-pointer">Push Notification</Label>
                      <Switch
                        checked={settings.enablePushNotification}
                        onCheckedChange={(checked) => handleSettingChange("enablePushNotification", checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs cursor-pointer">Webhook</Label>
                      <Switch
                        checked={settings.enableWebhook}
                        onCheckedChange={(checked) => handleSettingChange("enableWebhook", checked)}
                      />
                    </div>
                  </div>
                </div>

                {/* Webhook URL */}
                {settings.enableWebhook && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-muted-foreground">Webhook URL</Label>
                    <input
                      type="text"
                      placeholder="https://your-webhook-url.com"
                      value={settings.webhookUrl || ""}
                      onChange={(e) => handleSettingChange("webhookUrl", e.target.value)}
                      className="w-full px-2 py-1 text-xs bg-muted border border-border rounded text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                )}

                <Button className="w-full text-xs" onClick={() => toast.success("Settings saved!")}>
                  Save Settings
                </Button>
              </CardContent>
            </Card>

            {/* Alert Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Alert Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Alerts</span>
                  <span className="font-semibold">{alerts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active</span>
                  <span className="font-semibold text-blue-400">{alerts.filter(a => a.status === "active").length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Triggered</span>
                  <span className="font-semibold text-emerald-400">{alerts.filter(a => a.status === "triggered").length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dismissed</span>
                  <span className="font-semibold text-gray-400">{alerts.filter(a => a.status === "dismissed").length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
