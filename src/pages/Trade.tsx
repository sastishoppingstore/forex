import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  BarChart3,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

// Lightweight charts wrapper
function TradingChart({
  symbol,
  data,
}: {
  symbol: string;
  data: Array<{ timestamp: Date; open: string; high: string; low: string; close: string }>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const seriesRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;

    async function initChart() {
      if (!containerRef.current || !mounted) return;

      const { createChart, CandlestickSeries } = await import(
        "lightweight-charts"
      );

      if (!mounted || !containerRef.current) return;

      const chart = createChart(containerRef.current, {
        layout: {
          background: { color: "transparent" },
          textColor: "#94a3b8",
        },
        grid: {
          vertLines: { color: "#1e293b" },
          horzLines: { color: "#1e293b" },
        },
        crosshair: { mode: 1 },
        rightPriceScale: {
          borderColor: "#334155",
        },
        timeScale: {
          borderColor: "#334155",
          timeVisible: true,
        },
        autoSize: true,
      });

      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#22c55e",
        downColor: "#ef4444",
        borderUpColor: "#22c55e",
        borderDownColor: "#ef4444",
        wickUpColor: "#22c55e",
        wickDownColor: "#ef4444",
      });

      chartRef.current = chart;
      seriesRef.current = candleSeries;
    }

    initChart();

    return () => {
      mounted = false;
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current || !data.length) return;

    const chartData = data.map((d) => ({
      time: (new Date(d.timestamp).getTime() / 1000) as any,
      open: parseFloat(d.open),
      high: parseFloat(d.high),
      low: parseFloat(d.low),
      close: parseFloat(d.close),
    }));

    seriesRef.current.setData(chartData);
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, [data]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[400px] md:h-[500px] rounded-lg"
    />
  );
}

// Order Book Component
function OrderBook({ symbol, currentPrice }: { symbol: string; currentPrice: number }) {
  const generateOrders = (side: "bid" | "ask", count: number) => {
    const orders = [];
    for (let i = 0; i < count; i++) {
      const offset = (i + 1) * (symbol.includes("JPY") ? 0.005 : 0.00005);
      const price =
        side === "bid"
          ? currentPrice - offset
          : currentPrice + offset;
      const size = (Math.random() * 5 + 0.1).toFixed(2);
      orders.push({ price: price.toFixed(5), size, total: (parseFloat(size) * price).toFixed(2) });
    }
    return orders;
  };

  const asks = generateOrders("ask", 8).reverse();
  const bids = generateOrders("bid", 8);

  return (
    <div className="space-y-1 text-xs">
      <div className="grid grid-cols-3 gap-2 px-2 text-muted-foreground font-medium">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>
      {asks.map((a, i) => (
        <div key={`ask-${i}`} className="grid grid-cols-3 gap-2 px-2 py-0.5 hover:bg-red-500/5">
          <span className="text-red-500 font-mono">{a.price}</span>
          <span className="text-right font-mono">{a.size}</span>
          <span className="text-right font-mono text-muted-foreground">{a.total}</span>
        </div>
      ))}
      <div className="py-2 text-center font-bold text-lg">
        {currentPrice.toFixed(5)}
      </div>
      {bids.map((b, i) => (
        <div key={`bid-${i}`} className="grid grid-cols-3 gap-2 px-2 py-0.5 hover:bg-green-500/5">
          <span className="text-green-500 font-mono">{b.price}</span>
          <span className="text-right font-mono">{b.size}</span>
          <span className="text-right font-mono text-muted-foreground">{b.total}</span>
        </div>
      ))}
    </div>
  );
}

// Recent Trades Component
function RecentTrades({ symbol }: { symbol: string }) {
  const trades = Array.from({ length: 20 }).map((_, i) => ({
    price: (1.08 + Math.random() * 0.002).toFixed(5),
    size: (Math.random() * 2 + 0.01).toFixed(2),
    time: new Date(Date.now() - i * 5000).toLocaleTimeString(),
    side: Math.random() > 0.5 ? "buy" : "sell",
  }));

  return (
    <div className="space-y-1 text-xs max-h-[300px] overflow-y-auto">
      <div className="grid grid-cols-3 gap-2 px-2 text-muted-foreground font-medium">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Time</span>
      </div>
      {trades.map((t, i) => (
        <div key={i} className="grid grid-cols-3 gap-2 px-2 py-0.5">
          <span className={t.side === "buy" ? "text-green-500" : "text-red-500"}>
            {t.price}
          </span>
          <span className="text-right">{t.size}</span>
          <span className="text-right text-muted-foreground">{t.time}</span>
        </div>
      ))}
    </div>
  );
}

export default function Trade() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const { branding } = useBranding();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const formattedSymbol = symbol
    ? symbol.length === 6
      ? `${symbol.slice(0, 3)}/${symbol.slice(3)}`
      : symbol
    : "EUR/USD";

  const { data: pair } = trpc.markets.getBySymbol.useQuery(
    { symbol: formattedSymbol },
    { enabled: !!formattedSymbol }
  );

  const { data: chartData } = trpc.markets.chartData.useQuery(
    { symbol: formattedSymbol, timeframe: "1h" },
    { enabled: !!formattedSymbol }
  );

  const utils = trpc.useUtils();
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: () => {
      toast({ title: "Order created successfully" });
      utils.orders.active.invalidate();
      utils.wallet.list.invalidate();
    },
    onError: (err) => {
      toast({ title: "Order failed", description: err.message, variant: "destructive" });
    },
  });

  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit" | "stop">("market");
  const [quantity, setQuantity] = useState("0.01");
  const [price, setPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [leverage, setLeverage] = useState([1]);

  const currentPrice = pair?.price?.bid ?? 1.0845;
  const margin = ((parseFloat(quantity || "0") * currentPrice) / leverage[0]).toFixed(2);

  const handleSubmitOrder = () => {
    if (!isAuthenticated) {
      toast({ title: "Please login to trade" });
      return;
    }
    createOrder.mutate({
      symbol: formattedSymbol,
      type: orderType,
      side,
      quantity,
      ...(orderType !== "market" && price ? { price } : {}),
      ...(stopLoss ? { stopLoss } : {}),
      ...(takeProfit ? { takeProfit } : {}),
      leverage: leverage[0],
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/markets")}
          className="p-2 rounded-lg hover:bg-accent transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{formattedSymbol}</h1>
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline">{pair?.type ?? "forex"}</Badge>
            <span
              className={`font-medium ${
                (pair?.price?.change24h ?? 0) >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {(pair?.price?.change24h ?? 0) >= 0 ? "+" : ""}
              {pair?.price?.change24h?.toFixed(2)}%
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl font-bold font-mono">
              {currentPrice.toFixed(5)}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-600">
                Bid: {pair?.price?.bid?.toFixed(5) ?? currentPrice.toFixed(5)}
              </span>
              <span className="text-red-600">
                Ask: {pair?.price?.ask?.toFixed(5) ?? (currentPrice + 0.0001).toFixed(5)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Chart */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Price Chart</span>
              <div className="ml-auto flex gap-1">
                {["1m", "5m", "15m", "1h", "4h", "1d"].map((tf) => (
                  <button
                    key={tf}
                    className="px-2 py-1 text-xs rounded hover:bg-accent transition-colors"
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <TradingChart
              symbol={formattedSymbol}
              data={chartData ?? []}
            />
          </div>

          {/* Order Book + Recent Trades */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border p-4">
              <h3 className="text-sm font-medium mb-3">Order Book</h3>
              <OrderBook symbol={formattedSymbol} currentPrice={currentPrice} />
            </div>
            <div className="rounded-xl border p-4">
              <h3 className="text-sm font-medium mb-3">Recent Trades</h3>
              <RecentTrades symbol={formattedSymbol} />
            </div>
          </div>
        </div>

        {/* Order Panel */}
        <div className="space-y-4">
          <div className="rounded-xl border p-4 space-y-4">
            {/* Buy/Sell Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSide("buy")}
                className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                  side === "buy"
                    ? "bg-green-500 text-white"
                    : "border hover:bg-green-500/10"
                }`}
              >
                <TrendingUp className="h-4 w-4 inline mr-1" />
                Buy
              </button>
              <button
                onClick={() => setSide("sell")}
                className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                  side === "sell"
                    ? "bg-red-500 text-white"
                    : "border hover:bg-red-500/10"
                }`}
              >
                <TrendingDown className="h-4 w-4 inline mr-1" />
                Sell
              </button>
            </div>

            {/* Order Type */}
            <div className="grid grid-cols-3 gap-1">
              {(["market", "limit", "stop"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className={`py-1.5 rounded text-xs font-medium capitalize transition-colors ${
                    orderType === t
                      ? "bg-primary text-primary-foreground"
                      : "border hover:bg-accent"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Quantity */}
            <div className="space-y-1.5">
              <Label className="text-xs">Lot Size</Label>
              <div className="relative">
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="pr-16"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  Lots
                </span>
              </div>
            </div>

            {/* Price (for limit/stop) */}
            {orderType !== "market" && (
              <div className="space-y-1.5">
                <Label className="text-xs">
                  {orderType === "limit" ? "Limit Price" : "Stop Price"}
                </Label>
                <Input
                  type="number"
                  step="0.00001"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder={currentPrice.toFixed(5)}
                />
              </div>
            )}

            {/* Leverage */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs">Leverage</Label>
                <span className="text-xs font-medium">{leverage[0]}x</span>
              </div>
              <Slider
                value={leverage}
                onValueChange={setLeverage}
                min={1}
                max={parseInt(branding.maxLeverage) || 500}
                step={1}
              />
            </div>

            {/* Stop Loss / Take Profit */}
            <div className="space-y-1.5">
              <Label className="text-xs">Stop Loss</Label>
              <Input
                type="number"
                step="0.00001"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Take Profit</Label>
              <Input
                type="number"
                step="0.00001"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                placeholder="Optional"
              />
            </div>

            {/* Margin Display */}
            <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Required Margin</span>
                <span className="font-medium">${margin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Leverage</span>
                <span className="font-medium">{leverage[0]}x</span>
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmitOrder}
              disabled={createOrder.isPending}
              className={`w-full py-3 rounded-lg text-white font-medium transition-opacity hover:opacity-90 disabled:opacity-50 ${
                side === "buy" ? "bg-green-500" : "bg-red-500"
              }`}
            >
              {createOrder.isPending
                ? "Submitting..."
                : `${side === "buy" ? "Buy" : "Sell"} ${formattedSymbol}`}
            </button>

            {!isAuthenticated && (
              <p className="text-xs text-center text-muted-foreground">
                Login required to place trades
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
