import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Check, X, Shield } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function AdminUsers() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Shield className="h-10 w-10 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">Access Denied</h3>
        <p className="text-sm text-muted-foreground mt-2">Only administrators can access this page.</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/dashboard")}>
          Go to Dashboard
        </Button>
      </div>
    );
  }

  const usersQuery = trpc.admin.listUsers.useQuery();
  const pendingQuery = trpc.admin.pendingUsers.useQuery();

  const approveUser = trpc.admin.approveUser.useMutation({
    onSuccess: () => {
      toast.success("User approved!");
      usersQuery.refetch();
      pendingQuery.refetch();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  const rejectUser = trpc.admin.rejectUser.useMutation({
    onSuccess: () => {
      toast.success("User rejected.");
      usersQuery.refetch();
      pendingQuery.refetch();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  if (usersQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const allUsers = (usersQuery.data || []) as any[];
  const pendingUsers = (pendingQuery.data || []) as any[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve or reject user access requests
        </p>
      </div>

      {/* Pending Users */}
      {pendingUsers.length > 0 && (
        <Card className="border-[oklch(0.75_0.15_80)]/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.75_0.15_80)] animate-pulse" />
              Pending Approval ({pendingUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingUsers.map((u: any) => (
                <div key={u.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border/50">
                  <div>
                    <div className="font-semibold">{u.name || "Unknown"}</div>
                    <div className="text-xs text-muted-foreground">{u.email || "No email"}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Registered: {new Date(u.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => approveUser.mutate({ userId: u.id })}
                      disabled={approveUser.isPending}
                      className="bg-[oklch(0.72_0.19_142)] hover:bg-[oklch(0.72_0.19_142)]/80"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => rejectUser.mutate({ userId: u.id })}
                      disabled={rejectUser.isPending}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" />
            All Users ({allUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-3 font-semibold">Name</th>
                  <th className="text-left py-3 px-3 font-semibold">Email</th>
                  <th className="text-left py-3 px-3 font-semibold">Role</th>
                  <th className="text-left py-3 px-3 font-semibold">Status</th>
                  <th className="text-left py-3 px-3 font-semibold">Last Sign In</th>
                  <th className="text-right py-3 px-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u: any) => {
                  const statusColor = u.status === "approved"
                    ? "bg-[oklch(0.72_0.19_142)]/10 text-[oklch(0.72_0.19_142)]"
                    : u.status === "pending"
                    ? "bg-[oklch(0.75_0.15_80)]/10 text-[oklch(0.75_0.15_80)]"
                    : "bg-[oklch(0.65_0.22_25)]/10 text-[oklch(0.65_0.22_25)]";

                  return (
                    <tr key={u.id} className="border-b border-border/30 hover:bg-secondary/30">
                      <td className="py-3 px-3 font-medium">{u.name || "-"}</td>
                      <td className="py-3 px-3 text-muted-foreground">{u.email || "-"}</td>
                      <td className="py-3 px-3">
                        <Badge variant="outline" className={u.role === "admin" ? "text-primary border-primary/30" : ""}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <Badge className={statusColor}>{u.status}</Badge>
                      </td>
                      <td className="py-3 px-3 text-muted-foreground text-xs">
                        {new Date(u.lastSignedIn).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {u.role !== "admin" && u.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => approveUser.mutate({ userId: u.id })}
                            disabled={approveUser.isPending}
                          >
                            Approve
                          </Button>
                        )}
                        {u.role !== "admin" && u.status === "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive"
                            onClick={() => rejectUser.mutate({ userId: u.id })}
                            disabled={rejectUser.isPending}
                          >
                            Revoke
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
