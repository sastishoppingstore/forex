import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";

export default function Markets() {
  const { data: markets, isLoading } = trpc.markets.list.useQuery(undefined, {
    refetchInterval: 5000,
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "forex" | "crypto">("all");
  const [sortBy, setSortBy] = useState<"symbol" | "change">("symbol");

  const filtered = (markets ?? [])
    .filter((m) => {
      if (filter !== "all" && m.type !== filter) return false;
      if (search) {
        const q = search.toUpperCase();
        return (
          m.symbol.toUpperCase().includes(q) ||
          m.baseCurrency.toUpperCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "change")
        return (b.change24h ?? 0) - (a.change24h ?? 0);
      return a.symbol.localeCompare(b.symbol);
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Markets</h1>
        <p className="text-muted-foreground mt-1">
          Browse and trade all available instruments
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search pairs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "forex", "crypto"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "border hover:bg-accent"
              }`}
            >
              {f}
            </button>
          ))}
          <button
            onClick={() =>
              setSortBy(sortBy === "symbol" ? "change" : "symbol")
            }
            className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium border hover:bg-accent transition-colors"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortBy === "symbol" ? "Name" : "Change"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Pair</th>
                <th className="px-4 py-3 text-right font-medium">Bid</th>
                <th className="px-4 py-3 text-right font-medium">Ask</th>
                <th className="px-4 py-3 text-right font-medium">24h Change</th>
                <th className="px-4 py-3 text-right font-medium">High</th>
                <th className="px-4 py-3 text-right font-medium">Low</th>
                <th className="px-4 py-3 text-right font-medium">Volume</th>
                <th className="px-4 py-3 text-center font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-muted rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No markets found
                  </td>
                </tr>
              ) : (
                filtered.map((market) => (
                  <tr
                    key={market.symbol}
                    className="border-b hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{market.symbol}</span>
                        <Badge variant="outline" className="text-xs">
                          {market.type}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {market.bid?.toFixed(
                        market.symbol.includes("JPY") ? 3 : 5
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {market.ask?.toFixed(
                        market.symbol.includes("JPY") ? 3 : 5
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          (market.change24h ?? 0) >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {(market.change24h ?? 0) >= 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {(market.change24h ?? 0) >= 0 ? "+" : ""}
                        {market.change24h?.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {market.high?.toFixed(
                        market.symbol.includes("JPY") ? 3 : 5
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {market.low?.toFixed(
                        market.symbol.includes("JPY") ? 3 : 5
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {(market.volume ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Link
                        to={`/trade/${market.symbol.replace("/", "")}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                      >
                        Trade
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
