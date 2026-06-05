import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase,
  X,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";

export default function OrdersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const utils = trpc.useUtils();
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const { data: activeOrders, isLoading: loadingActive } =
    trpc.orders.active.useQuery(undefined, { enabled: !!user });
  const { data: allOrders, isLoading: loadingAll } =
    trpc.orders.list.useQuery(undefined, { enabled: !!user });

  const cancelOrder = trpc.orders.cancel.useMutation({
    onSuccess: () => {
      utils.orders.active.invalidate();
      utils.orders.list.invalidate();
      utils.wallet.list.invalidate();
      toast({ title: "Order cancelled" });
    },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "executed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "cancelled":
        return <Ban className="h-4 w-4 text-gray-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  const displayOrders = activeTab === "active" ? activeOrders : allOrders;
  const isLoading = activeTab === "active" ? loadingActive : loadingAll;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground mt-1">
          Manage your trading orders
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab("active")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "active"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Active Orders ({activeOrders?.length ?? 0})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "history"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Order History
        </button>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Side</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3 text-right">Filled</th>
                <th className="px-4 py-3 text-right">Leverage</th>
                <th className="px-4 py-3 text-right">Margin</th>
                <th className="px-4 py-3 text-right">P&L</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
                {activeTab === "active" && (
                  <th className="px-4 py-3 text-center">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: activeTab === "active" ? 12 : 11 }).map(
                      (_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-muted rounded animate-pulse" />
                        </td>
                      )
                    )}
                  </tr>
                ))
              ) : displayOrders && displayOrders.length > 0 ? (
                displayOrders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">
                      #{order.id}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      <Badge variant="outline" className="text-xs">
                        {order.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          order.side === "buy"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {order.side === "buy" ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {order.side.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {order.price
                        ? parseFloat(order.price.toString()).toFixed(5)
                        : "Market"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {parseFloat(order.quantity.toString()).toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {parseFloat(order.filledQuantity.toString()).toFixed(4)}
                    </td>
                    <td className="px-4 py-3 text-right">{order.leverage}x</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {order.marginUsed
                        ? `$${parseFloat(order.marginUsed.toString()).toFixed(2)}`
                        : "-"}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-medium ${
                        parseFloat(order.profitLoss?.toString() ?? "0") >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {parseFloat(order.profitLoss?.toString() ?? "0") >= 0
                        ? "+"
                        : ""}
                      {parseFloat(
                        order.profitLoss?.toString() ?? "0"
                      ).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          order.status === "executed"
                            ? "default"
                            : order.status === "pending"
                            ? "secondary"
                            : order.status === "cancelled"
                            ? "outline"
                            : "destructive"
                        }
                        className="text-xs flex items-center gap-1 w-fit"
                      >
                        {statusIcon(order.status)}
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                    {activeTab === "active" && (
                      <td className="px-4 py-3 text-center">
                        {order.status === "pending" && (
                          <button
                            onClick={() => cancelOrder.mutate({ id: order.id })}
                            disabled={cancelOrder.isPending}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <X className="h-3 w-3" />
                            Cancel
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={activeTab === "active" ? 12 : 11}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    <Briefcase className="h-8 w-8 mx-auto mb-3 opacity-50" />
                    <p>No {activeTab} orders</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
