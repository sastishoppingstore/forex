import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

export default function WalletPage() {
  const { branding } = useBranding();
  const { user } = useAuth();
  const { toast } = useToast();
  const utils = trpc.useUtils();

  const { data: wallets, isLoading } = trpc.wallet.list.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: transactions } = trpc.wallet.transactions.useQuery(undefined, {
    enabled: !!user,
  });

  const createWallet = trpc.wallet.getOrCreate.useMutation({
    onSuccess: () => {
      utils.wallet.list.invalidate();
      toast({ title: "Wallet created" });
    },
  });

  const deposit = trpc.wallet.deposit.useMutation({
    onSuccess: () => {
      utils.wallet.transactions.invalidate();
      toast({ title: "Deposit request submitted" });
      setDepositOpen(false);
      setDepositAmount("");
    },
  });

  const withdraw = trpc.wallet.withdraw.useMutation({
    onSuccess: () => {
      utils.wallet.transactions.invalidate();
      toast({ title: "Withdrawal request submitted" });
      setWithdrawOpen(false);
      setWithdrawAmount("");
    },
  });

  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositCurrency, setDepositCurrency] = useState("USD");
  const [withdrawCurrency, setWithdrawCurrency] = useState("USD");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState<"bank_transfer" | "crypto" | "credit_card">("bank_transfer");
  const [withdrawMethod, setWithdrawMethod] = useState<"bank_transfer" | "crypto" | "credit_card">("bank_transfer");

  const currencies = ["USD", "EUR", "GBP", "JPY", "BTC", "ETH", "USDT"];

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const statusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "failed":
        return "destructive";
      case "pending":
        return "secondary";
      default:
        return "outline";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Wallet</h1>
          <p className="text-muted-foreground mt-1">
            Manage your funds and transactions
          </p>
        </div>
        <button
          onClick={() => setDepositOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: branding.primaryColor }}
        >
          <Plus className="h-4 w-4" />
          Deposit
        </button>
      </div>

      {/* Wallet Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/4 mb-3" />
              <div className="h-8 bg-muted rounded w-1/2" />
            </div>
          ))
        ) : wallets && wallets.length > 0 ? (
          wallets.map((w) => (
            <div key={w.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-muted-foreground">
                  {w.currency}
                </span>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold">
                {parseFloat(w.balance.toString()).toFixed(8)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Available:{" "}
                {(
                  parseFloat(w.balance.toString()) -
                  parseFloat(w.lockedBalance.toString())
                ).toFixed(8)}
              </div>
              {parseFloat(w.lockedBalance.toString()) > 0 && (
                <div className="text-xs text-orange-500 mt-1">
                  Locked: {parseFloat(w.lockedBalance.toString()).toFixed(8)}
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setDepositCurrency(w.currency);
                    setDepositOpen(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-md text-xs font-medium border hover:bg-accent transition-colors"
                >
                  <ArrowDownLeft className="h-3 w-3" />
                  Deposit
                </button>
                <button
                  onClick={() => {
                    setWithdrawCurrency(w.currency);
                    setWithdrawOpen(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-md text-xs font-medium border hover:bg-accent transition-colors"
                >
                  <ArrowUpRight className="h-3 w-3" />
                  Withdraw
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-xl border p-8 text-center text-muted-foreground">
            <Wallet className="h-8 w-8 mx-auto mb-3 opacity-50" />
            <p>No wallets yet</p>
            <p className="text-sm mt-1">Create your first wallet to start</p>
          </div>
        )}

        {/* Create New Wallet */}
        <div className="rounded-xl border border-dashed p-5 flex flex-col items-center justify-center gap-3">
          <p className="text-sm text-muted-foreground">Create a new wallet</p>
          <Select onValueChange={(v) => createWallet.mutate({ currency: v })}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Deposit Modal */}
      {depositOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-xl border p-6 w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold">Deposit {depositCurrency}</h2>
            <div className="space-y-3">
              <div>
                <Label>Currency</Label>
                <Select value={depositCurrency} onValueChange={setDepositCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Amount (Min: ${branding.minDeposit})</Label>
                <Input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
              <div>
                <Label>Method</Label>
                <Select value={depositMethod} onValueChange={(v: any) => setDepositMethod(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="crypto">Cryptocurrency</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDepositOpen(false)}
                className="flex-1 py-2 rounded-lg border font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  deposit.mutate({
                    currency: depositCurrency,
                    amount: depositAmount,
                    method: depositMethod,
                  })
                }
                disabled={!depositAmount || deposit.isPending}
                className="flex-1 py-2 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: branding.primaryColor }}
              >
                {deposit.isPending ? "Processing..." : "Submit Deposit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {withdrawOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-background rounded-xl border p-6 w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold">Withdraw {withdrawCurrency}</h2>
            <div className="space-y-3">
              <div>
                <Label>Currency</Label>
                <Select value={withdrawCurrency} onValueChange={setWithdrawCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Amount</Label>
                <Input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
              <div>
                <Label>Method</Label>
                <Select value={withdrawMethod} onValueChange={(v: any) => setWithdrawMethod(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="crypto">Cryptocurrency</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setWithdrawOpen(false)}
                className="flex-1 py-2 rounded-lg border font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  withdraw.mutate({
                    currency: withdrawCurrency,
                    amount: withdrawAmount,
                    method: withdrawMethod,
                  })
                }
                disabled={!withdrawAmount || withdraw.isPending}
                className="flex-1 py-2 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: branding.primaryColor }}
              >
                {withdraw.isPending ? "Processing..." : "Submit Withdrawal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="rounded-xl border">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Transaction History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Fee</th>
                <th className="px-4 py-3 text-left">Method</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions && transactions.length > 0 ? (
                transactions.map((tx) => (
                  <tr key={tx.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3 capitalize">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          tx.type === "deposit"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {tx.type === "deposit" ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {parseFloat(tx.amount.toString()).toFixed(8)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {parseFloat(tx.fee.toString()).toFixed(8)}
                    </td>
                    <td className="px-4 py-3 capitalize">{tx.method.replace("_", " ")}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(tx.status)} className="text-xs flex items-center gap-1 w-fit">
                        {statusIcon(tx.status)}
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {tx.createdAt
                        ? new Date(tx.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No transactions yet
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
