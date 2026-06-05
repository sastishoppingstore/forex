import { useState } from "react";
import { useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Users,
  BarChart3,
  Wallet,
  Settings,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  TrendingUp,
  DollarSign,
  Activity,
  Lock,
} from "lucide-react";

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { branding } = useBranding();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "orders" | "transactions" | "settings">("dashboard");
  const [userSearch, setUserSearch] = useState("");
  const [txFilter, setTxFilter] = useState<"all" | "pending">("all");

  // Redirect non-admin users
  if (isAuthenticated && user?.role !== "admin") {
    return (
      <div className="text-center py-16">
        <Lock className="h-12 w-12 mx-auto mb-4 text-red-500" />
        <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">Admin privileges required</p>
      </div>
    );
  }

  const { data: dashboard, isLoading: dashLoading } = trpc.admin.dashboard.useQuery(
    undefined,
    { enabled: user?.role === "admin" && activeTab === "dashboard" }
  );
  const { data: users } = trpc.admin.users.useQuery(undefined, {
    enabled: user?.role === "admin" && activeTab === "users",
  });
  const { data: orders } = trpc.admin.orders.useQuery(undefined, {
    enabled: user?.role === "admin" && activeTab === "orders",
  });
  const { data: transactions } = trpc.admin.transactions.useQuery(undefined, {
    enabled: user?.role === "admin" && activeTab === "transactions",
  });
  const { data: allSettings } = trpc.admin.settings.useQuery(undefined, {
    enabled: user?.role === "admin" && activeTab === "settings",
  });

  const utils = trpc.useUtils();

  const updateUserStatus = trpc.admin.updateUserStatus.useMutation({
    onSuccess: () => {
      utils.admin.users.invalidate();
      utils.admin.dashboard.invalidate();
      toast({ title: "User status updated" });
    },
  });

  const approveTx = trpc.wallet.approveTransaction.useMutation({
    onSuccess: () => {
      utils.admin.transactions.invalidate();
      utils.admin.dashboard.invalidate();
      toast({ title: "Transaction approved" });
    },
  });

  const rejectTx = trpc.wallet.rejectTransaction.useMutation({
    onSuccess: () => {
      utils.admin.transactions.invalidate();
      utils.admin.dashboard.invalidate();
      toast({ title: "Transaction rejected" });
    },
  });

  const bulkUpdateSettings = trpc.admin.bulkUpdateSettings.useMutation({
    onSuccess: () => {
      utils.admin.settings.invalidate();
      utils.settings.public.invalidate();
      toast({ title: "Settings updated" });
    },
  });

  // Settings form state
  const [siteName, setSiteName] = useState("W-FX");
  const [primaryColor, setPrimaryColor] = useState("#2563eb");
  const [secondaryColor, setSecondaryColor] = useState("#0f172a");
  const [contactEmail, setContactEmail] = useState("support@w-fx.com");
  const [supportPhone, setSupportPhone] = useState("+1-800-WFX-TRADE");
  const [minDeposit, setMinDeposit] = useState("10");
  const [maxLeverage, setMaxLeverage] = useState("500");

  const handleSaveSettings = () => {
    bulkUpdateSettings.mutate([
      { key: "site_name", value: siteName, type: "string", group: "branding", isPublic: true },
      { key: "primary_color", value: primaryColor, type: "string", group: "branding", isPublic: true },
      { key: "secondary_color", value: secondaryColor, type: "string", group: "branding", isPublic: true },
      { key: "contact_email", value: contactEmail, type: "string", group: "branding", isPublic: true },
      { key: "support_phone", value: supportPhone, type: "string", group: "branding", isPublic: true },
      { key: "min_deposit", value: minDeposit, type: "number", group: "payment", isPublic: true },
      { key: "max_leverage", value: maxLeverage, type: "number", group: "trading", isPublic: true },
    ]);
  };

  const tabs = [
    { key: "dashboard", label: "Dashboard", icon: Activity },
    { key: "users", label: "Users", icon: Users },
    { key: "orders", label: "Orders", icon: BarChart3 },
    { key: "transactions", label: "Transactions", icon: Wallet },
    { key: "settings", label: "Settings", icon: Settings },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-6 w-6" style={{ color: branding.primaryColor }} />
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground text-sm">Manage your trading platform</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {dashLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/3 mb-3" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : dashboard ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border bg-card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                      <Users className="h-4 w-4 text-blue-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Total Users</span>
                  </div>
                  <div className="text-2xl font-bold">{dashboard.stats.totalUsers}</div>
                  <div className="text-xs text-green-600 mt-1">{dashboard.stats.activeUsers} active</div>
                </div>
                <div className="rounded-xl border bg-card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
                      <BarChart3 className="h-4 w-4 text-purple-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Total Orders</span>
                  </div>
                  <div className="text-2xl font-bold">{dashboard.stats.totalOrders}</div>
                  <div className="text-xs text-yellow-600 mt-1">{dashboard.stats.pendingOrders} pending</div>
                </div>
                <div className="rounded-xl border bg-card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
                      <DollarSign className="h-4 w-4 text-green-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Total Volume</span>
                  </div>
                  <div className="text-2xl font-bold">${dashboard.stats.totalVolume}</div>
                  <div className="text-xs text-muted-foreground mt-1">Completed transactions</div>
                </div>
                <div className="rounded-xl border bg-card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
                      <Wallet className="h-4 w-4 text-orange-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Pending</span>
                  </div>
                  <div className="text-2xl font-bold">
                    {dashboard.stats.pendingDeposits + dashboard.stats.pendingWithdrawals}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {dashboard.stats.pendingDeposits} deposits / {dashboard.stats.pendingWithdrawals} withdrawals
                  </div>
                </div>
              </div>

              {/* Recent Data */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl border">
                  <div className="p-4 border-b font-semibold text-sm">Recent Users</div>
                  <div className="divide-y max-h-[300px] overflow-y-auto">
                    {dashboard.recentUsers.map((u) => (
                      <div key={u.id} className="p-3 flex items-center justify-between text-sm">
                        <div>
                          <span className="font-medium">{u.name || "Unknown"}</span>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </div>
                        <Badge variant={u.status === "active" ? "default" : "destructive"} className="text-xs">
                          {u.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border">
                  <div className="p-4 border-b font-semibold text-sm">Recent Transactions</div>
                  <div className="divide-y max-h-[300px] overflow-y-auto">
                    {dashboard.recentTransactions.map((tx) => (
                      <div key={tx.id} className="p-3 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          {tx.type === "deposit" ? (
                            <ArrowDownLeft className="h-4 w-4 text-green-500" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4 text-red-500" />
                          )}
                          <span className="capitalize">{tx.type}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{parseFloat(tx.amount.toString()).toFixed(4)}</div>
                          <Badge variant={tx.status === "completed" ? "default" : "secondary"} className="text-xs">
                            {tx.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="rounded-xl border overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">All Users</h2>
            <div className="relative max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">KYC</th>
                  <th className="px-4 py-3 text-left">Joined</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users
                  ?.filter(
                    (u) =>
                      !userSearch ||
                      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
                      u.email?.toLowerCase().includes(userSearch.toLowerCase())
                  )
                  .map((u) => (
                    <tr key={u.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs">#{u.id}</td>
                      <td className="px-4 py-3">{u.name || "-"}</td>
                      <td className="px-4 py-3">{u.email || "-"}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="capitalize text-xs">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={u.status === "active" ? "default" : "destructive"}
                          className="text-xs"
                        >
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            u.kycStatus === "verified"
                              ? "default"
                              : u.kycStatus === "rejected"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-xs capitalize"
                        >
                          {u.kycStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex gap-1 justify-center">
                          <button
                            onClick={() =>
                              updateUserStatus.mutate({
                                id: u.id,
                                status: u.status === "active" ? "suspended" : "active",
                              })
                            }
                            className="px-2 py-1 text-xs rounded border hover:bg-accent transition-colors"
                          >
                            {u.status === "active" ? "Suspend" : "Activate"}
                          </button>
                          <button
                            onClick={() =>
                              updateUserStatus.mutate({
                                id: u.id,
                                status: "banned",
                              })
                            }
                            className="px-2 py-1 text-xs rounded border text-red-600 hover:bg-red-50 transition-colors"
                          >
                            Ban
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="rounded-xl border overflow-hidden">
          <div className="p-4 border-b font-semibold">All Orders</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Pair</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Side</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((o) => (
                  <tr key={o.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs">#{o.id}</td>
                    <td className="px-4 py-3">User #{o.userId}</td>
                    <td className="px-4 py-3">Pair #{o.marketPairId}</td>
                    <td className="px-4 py-3 capitalize">{o.type}</td>
                    <td className="px-4 py-3">
                      <span className={o.side === "buy" ? "text-green-600" : "text-red-600"}>
                        {o.side.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.price ? parseFloat(o.price.toString()).toFixed(5) : "Market"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {parseFloat(o.quantity.toString()).toFixed(4)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          o.status === "executed"
                            ? "default"
                            : o.status === "pending"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-xs"
                      >
                        {o.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === "transactions" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {(["all", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setTxFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  txFilter === f
                    ? "bg-primary text-primary-foreground"
                    : "border hover:bg-accent"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="rounded-xl border overflow-hidden">
            <div className="p-4 border-b font-semibold">Transactions</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">Type</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Method</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions
                    ?.filter((tx) => txFilter === "all" || tx.status === txFilter)
                    .map((tx) => (
                      <tr key={tx.id} className="border-b hover:bg-muted/30">
                        <td className="px-4 py-3 font-mono text-xs">#{tx.id}</td>
                        <td className="px-4 py-3 capitalize">
                          <span className={tx.type === "deposit" ? "text-green-600" : "text-red-600"}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {parseFloat(tx.amount.toString()).toFixed(8)}
                        </td>
                        <td className="px-4 py-3 capitalize">{tx.method.replace("_", " ")}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={tx.status === "completed" ? "default" : tx.status === "pending" ? "secondary" : "outline"}
                            className="text-xs"
                          >
                            {tx.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "-"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {tx.status === "pending" && (
                            <div className="flex gap-1 justify-center">
                              <button
                                onClick={() => approveTx.mutate({ id: tx.id })}
                                className="px-2 py-1 text-xs rounded bg-green-500 text-white hover:opacity-90 transition-opacity"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => rejectTx.mutate({ id: tx.id })}
                                className="px-2 py-1 text-xs rounded bg-red-500 text-white hover:opacity-90 transition-opacity"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === "settings" && (
        <div className="max-w-2xl space-y-6">
          <div className="rounded-xl border p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Platform Settings
            </h2>
            <p className="text-sm text-muted-foreground">
              Changes will be reflected immediately across the platform.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Site Name</Label>
                <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Primary Color</Label>
                <div className="flex gap-2">
                  <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                  <div
                    className="w-10 h-10 rounded border"
                    style={{ backgroundColor: primaryColor }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Secondary Color</Label>
                <div className="flex gap-2">
                  <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} />
                  <div
                    className="w-10 h-10 rounded border"
                    style={{ backgroundColor: secondaryColor }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Contact Email</Label>
                <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Support Phone</Label>
                <Input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Min Deposit ($)</Label>
                <Input type="number" value={minDeposit} onChange={(e) => setMinDeposit(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Max Leverage</Label>
                <Input type="number" value={maxLeverage} onChange={(e) => setMaxLeverage(e.target.value)} />
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={bulkUpdateSettings.isPending}
              className="px-6 py-2.5 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: branding.primaryColor }}
            >
              {bulkUpdateSettings.isPending ? "Saving..." : "Save Settings"}
            </button>
          </div>

          {/* Current Settings */}
          {allSettings && allSettings.length > 0 && (
            <div className="rounded-xl border overflow-hidden">
              <div className="p-4 border-b font-semibold text-sm">Current Settings</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left">Key</th>
                      <th className="px-4 py-3 text-left">Value</th>
                      <th className="px-4 py-3 text-left">Type</th>
                      <th className="px-4 py-3 text-left">Group</th>
                      <th className="px-4 py-3 text-left">Public</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allSettings.map((s) => (
                      <tr key={s.id} className="border-b hover:bg-muted/30">
                        <td className="px-4 py-3 font-mono text-xs">{s.key}</td>
                        <td className="px-4 py-3 max-w-[200px] truncate">{s.value}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-xs">{s.type}</Badge>
                        </td>
                        <td className="px-4 py-3 capitalize">{s.group}</td>
                        <td className="px-4 py-3">
                          <Badge variant={s.isPublic ? "default" : "outline"} className="text-xs">
                            {s.isPublic ? "Yes" : "No"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
