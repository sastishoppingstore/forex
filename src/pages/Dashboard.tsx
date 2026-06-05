import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  ArrowRight,
  Clock,
  Shield,
} from "lucide-react";

export default function Dashboard() {
  const { branding } = useBranding();
  const { user } = useAuth();

  const { data: wallets, isLoading: walletsLoading } =
    trpc.wallet.list.useQuery(undefined, { enabled: !!user });
  const { data: activeOrders } = trpc.orders.active.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: allOrders } = trpc.orders.list.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: transactions } = trpc.wallet.transactions.useQuery(undefined, {
    enabled: !!user,
  });

  const totalBalance =
    wallets?.reduce(
      (sum, w) => sum + parseFloat(w.balance.toString()),
      0
    ) ?? 0;
  const lockedBalance =
    wallets?.reduce(
      (sum, w) => sum + parseFloat(w.lockedBalance.toString()),
      0
    ) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {user?.name || "Trader"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Wallet className="h-4 w-4 text-blue-500" />
            </div>
            <span className="text-sm text-muted-foreground">
              Total Balance
            </span>
          </div>
          <div className="text-2xl font-bold">
            ${totalBalance.toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Across {wallets?.length ?? 0} currencies
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
              <DollarSign className="h-4 w-4 text-orange-500" />
            </div>
            <span className="text-sm text-muted-foreground">
              Used Margin
            </span>
          </div>
          <div className="text-2xl font-bold">
            ${lockedBalance.toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            In open positions
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
              <BarChart3 className="h-4 w-4 text-purple-500" />
            </div>
            <span className="text-sm text-muted-foreground">
              Active Orders
            </span>
          </div>
          <div className="text-2xl font-bold">
            {activeOrders?.length ?? 0}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Pending execution
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
              <Shield className="h-4 w-4 text-green-500" />
            </div>
            <span className="text-sm text-muted-foreground">KYC Status</span>
          </div>
          <div className="text-2xl font-bold capitalize">
            {user?.kycStatus ?? "Pending"}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            <Link
              to="/profile"
              className="hover:underline"
              style={{ color: branding.primaryColor }}
            >
              Complete verification
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wallets */}
        <div className="lg:col-span-2 rounded-xl border">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Wallets
            </h2>
            <Link
              to="/wallet"
              className="text-sm flex items-center gap-1 hover:underline"
              style={{ color: branding.primaryColor }}
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y">
            {walletsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/3 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/4" />
                </div>
              ))
            ) : wallets && wallets.length > 0 ? (
              wallets.map((w) => (
                <div
                  key={w.id}
                  className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div>
                    <span className="font-medium">{w.currency}</span>
                    <div className="text-xs text-muted-foreground">
                      Available: {(
                        parseFloat(w.balance.toString()) -
                        parseFloat(w.lockedBalance.toString())
                      ).toFixed(8)}{" "}
                      {w.currency}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      {parseFloat(w.balance.toString()).toFixed(8)}
                    </div>
                    {parseFloat(w.lockedBalance.toString()) > 0 && (
                      <div className="text-xs text-orange-500">
                        Locked: {parseFloat(w.lockedBalance.toString()).toFixed(8)}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                No wallets yet. Create one to start trading.
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border">
          <div className="p-4 border-b">
            <h2 className="font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Activity
            </h2>
          </div>
          <div className="divide-y max-h-[400px] overflow-y-auto">
            {transactions && transactions.length > 0 ? (
              transactions.slice(0, 10).map((tx) => (
                <div key={tx.id} className="p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize">{tx.type}</span>
                    <Badge
                      variant={
                        tx.status === "completed"
                          ? "default"
                          : tx.status === "pending"
                          ? "outline"
                          : "destructive"
                      }
                      className="text-xs"
                    >
                      {tx.status}
                    </Badge>
                  </div>
                  <div className="text-muted-foreground text-xs mt-1">
                    {parseFloat(tx.amount.toString()).toFixed(8)} via{" "}
                    {tx.method}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No recent activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Orders */}
      {activeOrders && activeOrders.length > 0 && (
        <div className="rounded-xl border">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Active Orders
            </h2>
            <Link
              to="/orders"
              className="text-sm flex items-center gap-1 hover:underline"
              style={{ color: branding.primaryColor }}
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Side</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Margin</th>
                  <th className="px-4 py-3 text-right">P&L</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3 capitalize">{order.type}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          order.side === "buy"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {order.side.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {order.price
                        ? parseFloat(order.price.toString()).toFixed(5)
                        : "Market"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {parseFloat(order.quantity.toString()).toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {order.marginUsed
                        ? `$${parseFloat(order.marginUsed.toString()).toFixed(2)}`
                        : "-"}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-medium ${
                        parseFloat(order.profitLoss?.toString() ?? "0") >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {parseFloat(order.profitLoss?.toString() ?? "0") >= 0
                        ? "+"
                        : ""
                      }
                      {parseFloat(order.profitLoss?.toString() ?? "0").toFixed(
                        2
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
